import 'server-only'
import { getOutlookNotifyRecipients } from '@/lib/env'
import { sendMail, type MailAttachment } from '@/lib/email'
import { contactFormSchema, getFieldErrors } from '../schema'
import { buildAutoConfirmationEmail, buildNotificationEmail } from './emailTemplates'
import { validateUploadedFiles, type ValidatedFile } from './files'
import { verifyTurnstile } from './turnstile'

export type ContactResult =
  | { status: 'ok' }
  | { status: 'invalid'; fields: Record<string, string> }
  | { status: 'turnstile-failed' }
  | { status: 'files-invalid'; message: string }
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

export async function processContactSubmission({ formData }: ProcessInput): Promise<ContactResult> {
  const raw = {
    type: stringField(formData, 'type'),
    name: stringField(formData, 'name'),
    email: stringField(formData, 'email'),
    phone: stringField(formData, 'phone'),
    company: stringField(formData, 'company'),
    position: stringField(formData, 'position'),
    message: stringField(formData, 'message'),
    website: stringField(formData, 'website'),
  }

  const parsed = contactFormSchema.safeParse(raw)
  const honeypotFilled = raw.website.trim().length > 0

  // Bots that fill the hidden field get the same response as a real submission.
  if (!parsed.success) {
    if (honeypotFilled) return { status: 'ok' }
    return { status: 'invalid', fields: getFieldErrors(parsed.error) }
  }

  if (honeypotFilled) return { status: 'ok' }

  const turnstileToken = stringField(formData, 'turnstileToken')
  if (!(await verifyTurnstile(turnstileToken))) {
    return { status: 'turnstile-failed' }
  }

  const rawFiles = formData.getAll('files').filter((entry): entry is File => entry instanceof File)
  const fileResult = await validateUploadedFiles(rawFiles)
  if (!fileResult.ok) {
    return { status: 'files-invalid', message: fileResult.message }
  }

  let outlookRecipients: string[]
  try {
    outlookRecipients = getOutlookNotifyRecipients()
  } catch {
    console.error('[contact] OUTLOOK_NOTIFY_EMAIL is not configured')
    return { status: 'error' }
  }

  const createdAt = new Date().toISOString()
  const notification = buildNotificationEmail(
    {
      type: parsed.data.type,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      company: parsed.data.company,
      ...(parsed.data.type === 'resume' && parsed.data.position?.trim()
        ? { position: parsed.data.position.trim() }
        : {}),
      message: parsed.data.message,
      createdAt,
    },
    fileResult.files.map((file) => ({
      filename: file.displayName,
      sizeBytes: file.size,
    }))
  )

  try {
    await sendMail({
      to: outlookRecipients,
      subject: notification.subject,
      text: notification.text,
      html: notification.html,
      replyTo: parsed.data.email,
      attachments: fileResult.files.map(toAttachment),
    })
  } catch {
    // This phase is stateless: no inquiry is saved, so a failed notification
    // cannot delete or undo a stored record. The visitor retries from the form.
    console.error('[contact] notification email failed')
    return { status: 'error' }
  }

  // Best effort only: the visitor's copy must never undo a delivered notification.
  try {
    const confirmation = buildAutoConfirmationEmail({
      type: parsed.data.type,
      name: parsed.data.name,
    })
    await sendMail({
      to: parsed.data.email,
      subject: confirmation.subject,
      text: confirmation.text,
      html: confirmation.html,
      replyTo: outlookRecipients[0],
    })
  } catch {
    console.error('[contact] auto-confirmation email failed')
  }

  return { status: 'ok' }
}
