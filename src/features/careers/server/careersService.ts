import 'server-only'
import { getOutlookNotifyRecipients } from '@/lib/env'
import { sendMail, type MailAttachment } from '@/lib/email'
import { findOpenPositionByTitle, getOpenPositions } from '@/features/careers/data/positions'
// Reuse the shared, already-audited upload validation (extension + MIME + magic
// bytes + size caps + filename sanitization + in-memory Buffer; no persistence).
import { validateUploadedFiles, type ValidatedFile } from '@/features/contact/server/files'
// Reuse the shared anti-spam controls: Cloudflare Turnstile + honeypot pattern.
import { verifyTurnstile } from '@/features/contact/server/turnstile'
import {
  CAREERS_HONEYPOT_FIELD,
  CAREERS_RESUME_FIELD,
  CAREERS_TURNSTILE_FIELD,
  careersApplicationSchema,
  getFieldErrors,
} from '../schema'
import { buildCareersApplicationEmail, buildCareersConfirmationEmail } from './emailTemplates'

/**
 * Careers application submission. This is a SEPARATE backend flow from general
 * contact inquiries (`processContactSubmission`); it shares only low-level
 * infrastructure (mail transport, upload validation, Turnstile). Nothing is
 * persisted; no resume is written to disk; no Microsoft Graph / SharePoint call
 * is made. The agreed pipeline is Website -> Outlook -> (external Power
 * Automate) -> SharePoint; this service stops at email delivery.
 */

export type CareersApplicationResult =
  | { status: 'ok' }
  | { status: 'invalid'; fields: Record<string, string> }
  | { status: 'turnstile-failed' }
  | { status: 'files-invalid'; message: string }
  | { status: 'no-open-positions' }
  | { status: 'error' }

type ProcessInput = {
  formData: FormData
}

function stringField(formData: FormData, name: string): string {
  const value = formData.get(name)
  return typeof value === 'string' ? value : ''
}

function toAttachment(file: ValidatedFile): MailAttachment {
  return {
    filename: file.displayName,
    contentType: file.mimeType,
    content: file.buffer,
  }
}

export async function processCareersApplication({
  formData,
}: ProcessInput): Promise<CareersApplicationResult> {
  const raw = {
    fullName: stringField(formData, 'fullName'),
    email: stringField(formData, 'email'),
    position: stringField(formData, 'position'),
    [CAREERS_HONEYPOT_FIELD]: stringField(formData, CAREERS_HONEYPOT_FIELD),
  }

  const honeypotFilled = (raw[CAREERS_HONEYPOT_FIELD] ?? '').trim().length > 0
  const parsed = careersApplicationSchema.safeParse(raw)

  // Bots that fill the hidden field get the same response as a real submission.
  if (honeypotFilled) return { status: 'ok' }
  if (!parsed.success) {
    return { status: 'invalid', fields: getFieldErrors(parsed.error) }
  }

  // Anti-spam: same Turnstile verification as contact. Order after schema check.
  const turnstileToken = stringField(formData, CAREERS_TURNSTILE_FIELD)
  if (!(await verifyTurnstile(turnstileToken))) {
    return { status: 'turnstile-failed' }
  }

  // Server-side approved-position check. Client choice + query params are not
  // trusted; only an approved, currently open POSITIONS entry passes. With no
  // active vacancies, `getOpenPositions()` is empty and nothing can match.
  const openPositions = getOpenPositions()
  if (openPositions.length === 0) {
    return { status: 'no-open-positions' }
  }
  const matched = findOpenPositionByTitle(parsed.data.position)
  if (!matched) {
    return { status: 'invalid', fields: { position: 'Choose an available position.' } }
  }
  const canonicalPosition = matched.title

  // Resume: exactly one uploaded file; reuse shared validation. A resume is
  // REQUIRED; nothing is silently dropped; no filename/URL/path inputs accepted.
  const resumeEntries = formData
    .getAll(CAREERS_RESUME_FIELD)
    .filter((entry): entry is File => entry instanceof File)
    .filter((file) => !(file.size === 0 && file.name.length === 0))

  if (resumeEntries.length !== 1) {
    return {
      status: 'files-invalid',
      message:
        resumeEntries.length === 0
          ? 'Please attach your resume.'
          : 'Please attach exactly one resume file.',
    }
  }

  const fileResult = await validateUploadedFiles(resumeEntries)
  if (!fileResult.ok) {
    return { status: 'files-invalid', message: fileResult.message }
  }
  const resume = fileResult.files[0]
  if (!resume) {
    return { status: 'files-invalid', message: 'Please attach your resume.' }
  }

  let outlookRecipients: string[]
  try {
    outlookRecipients = getOutlookNotifyRecipients()
  } catch {
    // Safe message; never expose which configuration key is missing.
    console.error('[careers] OUTLOOK_NOTIFY_EMAIL is not configured')
    return { status: 'error' }
  }

  const createdAt = new Date().toISOString()
  const notification = buildCareersApplicationEmail({
    fullName: parsed.data.fullName,
    email: parsed.data.email,
    position: canonicalPosition,
    resumeFilename: resume.displayName,
    createdAt,
  })

  try {
    // Success is returned only after the email service confirms acceptance.
    await sendMail({
      to: outlookRecipients,
      subject: notification.subject,
      text: notification.text,
      html: notification.html,
      replyTo: parsed.data.email,
      // The actual resume file, in memory; never a filename/path/URL reference.
      attachments: [toAttachment(resume)],
    })
  } catch {
    // No PII / resume contents logged; nothing persisted; visitor retries.
    console.error('[careers] notification email failed')
    return { status: 'error' }
  }

  // Best effort only: the applicant's copy never undoes the team notification.
  try {
    const confirmation = buildCareersConfirmationEmail({
      fullName: parsed.data.fullName,
      position: canonicalPosition,
    })
    await sendMail({
      to: parsed.data.email,
      subject: confirmation.subject,
      text: confirmation.text,
      html: confirmation.html,
      replyTo: outlookRecipients[0],
    })
  } catch {
    console.error('[careers] auto-confirmation email failed')
  }

  return { status: 'ok' }
}
