import 'server-only'
import { getNotifyRecipients } from '@/lib/env'
import { sendMail } from '@/lib/email'
import { createAdminClient } from '@/lib/supabase/admin'
import { contactFormSchema, getFieldErrors } from '../schema'
import {
  buildAutoConfirmationEmail,
  buildNotificationEmail,
  type EmailFileLink,
} from './emailTemplates'
import { validateUploadedFiles } from './files'
import { verifyTurnstile } from './turnstile'

const BUCKET = 'submission-files'
const RATE_LIMIT = 5
const RATE_WINDOW_MS = 60 * 60 * 1000
const SIGNED_URL_TTL_SECONDS = 60 * 60 * 24 * 7

export type ContactResult =
  | { status: 'ok' }
  | { status: 'invalid'; fields: Record<string, string> }
  | { status: 'rate-limited' }
  | { status: 'turnstile-failed' }
  | { status: 'files-invalid'; message: string }
  | { status: 'error' }

type ProcessInput = {
  formData: FormData
  ipHash: string
}

function stringField(formData: FormData, name: string): string {
  const value = formData.get(name)
  return typeof value === 'string' ? value : ''
}

function shortError(error: unknown): string {
  return error instanceof Error ? error.message.slice(0, 500) : 'Unknown email error'
}

function uniqueStorageName(name: string, used: Set<string>): string {
  if (!used.has(name)) return name
  const match = name.match(/^(.*?)(\.[^.]+)$/)
  const stem = match?.[1] ?? name
  const extension = match?.[2] ?? ''
  let index = 2
  let candidate = `${stem}-${index}${extension}`
  while (used.has(candidate)) {
    index += 1
    candidate = `${stem}-${index}${extension}`
  }
  return candidate
}

export async function processContactSubmission({
  formData,
  ipHash,
}: ProcessInput): Promise<ContactResult> {
  const raw = {
    type: stringField(formData, 'type'),
    name: stringField(formData, 'name'),
    email: stringField(formData, 'email'),
    phone: stringField(formData, 'phone'),
    company: stringField(formData, 'company'),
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

  const supabase = createAdminClient()

  const { count, error: rateError } = await supabase
    .from('submissions')
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', ipHash)
    .gte('created_at', new Date(Date.now() - RATE_WINDOW_MS).toISOString())

  if (rateError) {
    console.error('[contact] rate-limit query failed', rateError.code)
    return { status: 'error' }
  }
  if ((count ?? 0) >= RATE_LIMIT) {
    return { status: 'rate-limited' }
  }

  const rawFiles = formData.getAll('files').filter((entry): entry is File => entry instanceof File)
  const fileResult = await validateUploadedFiles(rawFiles)
  if (!fileResult.ok) {
    return { status: 'files-invalid', message: fileResult.message }
  }

  const { data, error: insertError } = await supabase
    .from('submissions')
    .insert({
      type: parsed.data.type,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone?.trim() || null,
      company: parsed.data.company?.trim() || null,
      message: parsed.data.message,
      ip_hash: ipHash,
    })
    .select('id, created_at')
    .single()

  if (insertError || !data) {
    console.error('[contact] submission insert failed', insertError?.code ?? 'unknown')
    return { status: 'error' }
  }

  const saved = data as { id: string; created_at: string }
  const fileLinks: EmailFileLink[] = []
  const usedNames = new Set<string>()
  let uploadFailure = false

  for (const file of fileResult.files) {
    const storageName = uniqueStorageName(file.storageName, usedNames)
    usedNames.add(storageName)
    const storagePath = `submissions/${saved.id}/${storageName}`

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, file.buffer, {
        contentType: file.mimeType,
        cacheControl: '3600',
        upsert: false,
      })

    if (uploadError) {
      uploadFailure = true
      console.error('[contact] file upload failed for submission', saved.id)
      continue
    }

    const { error: recordError } = await supabase.from('submission_files').insert({
      submission_id: saved.id,
      storage_path: storagePath,
      filename: file.displayName,
      size_bytes: file.size,
    })

    if (recordError) {
      uploadFailure = true
      console.error('[contact] file record failed for submission', saved.id)
      try {
        await supabase.storage.from(BUCKET).remove([storagePath])
      } catch {
        // The submission is already saved; cleanup is best effort.
      }
      continue
    }

    const { data: signed, error: signError } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS)

    if (signError || !signed?.signedUrl) {
      uploadFailure = true
      console.error('[contact] signed URL failed for submission', saved.id)
      continue
    }

    fileLinks.push({
      filename: file.displayName,
      sizeBytes: file.size,
      url: signed.signedUrl,
    })
  }

  let notifyRecipients: string[] = []
  try {
    notifyRecipients = getNotifyRecipients()
  } catch {
    notifyRecipients = []
  }

  const notification = buildNotificationEmail(
    {
      id: saved.id,
      type: parsed.data.type,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      company: parsed.data.company,
      message: parsed.data.message,
      createdAt: saved.created_at,
    },
    fileLinks,
    uploadFailure
  )

  try {
    if (notifyRecipients.length === 0) {
      throw new Error('NOTIFY_TO_EMAIL is not configured.')
    }

    await sendMail({
      to: notifyRecipients,
      subject: notification.subject,
      text: notification.text,
      html: notification.html,
      replyTo: parsed.data.email,
    })

    const { error: sentUpdateError } = await supabase
      .from('submissions')
      .update({ email_status: 'sent', email_error: null })
      .eq('id', saved.id)
    if (sentUpdateError) {
      console.error('[contact] could not mark email as sent for submission', saved.id)
    }
  } catch (error) {
    const message = shortError(error)
    console.error('[contact] notification email failed for submission', saved.id)
    const { error: failedUpdateError } = await supabase
      .from('submissions')
      .update({ email_status: 'failed', email_error: message })
      .eq('id', saved.id)
    if (failedUpdateError) {
      console.error('[contact] could not store email failure for submission', saved.id)
    }
  }

  // Best effort only: the visitor's copy must never block or undo the saved submission.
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
      replyTo: notifyRecipients[0],
    })
  } catch {
    console.error('[contact] auto-confirmation email failed for submission', saved.id)
  }

  return { status: 'ok' }
}
