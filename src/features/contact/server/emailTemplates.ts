import type { InquiryType } from '../constants'
import { EMAIL_SUBJECT_LABELS, getInquiryLabel } from '../constants'
import { escapeHtml, sanitizeHeader } from '@/lib/email/sanitize'
import { SITE } from '@/lib/site'

export type EmailFileLink = {
  filename: string
  sizeBytes: number
  url?: string
}

export type SubmissionSummary = {
  id: string
  type: InquiryType
  name: string
  email: string
  phone?: string | null
  company?: string | null
  message: string
  createdAt: string
}

export type NotificationEmail = {
  subject: string
  text: string
  html: string
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/New_York',
  }).format(date)
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function displayValue(value: string | null | undefined): string {
  return value?.trim() || 'Not provided'
}

function htmlRow(label: string, value: string): string {
  return `<tr><td style="width:130px;padding:6px 12px 6px 0;color:#6b675d;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;vertical-align:top;">${label}</td><td style="padding:6px 0;color:#14130f;font-size:15px;line-height:1.6;">${value}</td></tr>`
}

export function buildNotificationEmail(
  submission: SubmissionSummary,
  files: EmailFileLink[],
  uploadFailure = false
): NotificationEmail {
  const typeLabel = EMAIL_SUBJECT_LABELS[submission.type]
  const inquiryLabel = getInquiryLabel(submission.type)
  const safeName = sanitizeHeader(submission.name).slice(0, 120)
  const safePhone = sanitizeHeader(displayValue(submission.phone))
  const safeCompany = sanitizeHeader(displayValue(submission.company))
  const submittedAt = formatDate(submission.createdAt)
  const subject = `[${typeLabel}] New inquiry from ${safeName}`

  const fileText =
    files.length > 0
      ? files
          .map(
            (file) =>
              `- ${file.filename} (${formatBytes(file.sizeBytes)})${
                file.url ? `\n  ${file.url}` : '\n  (link unavailable)'
              }`
          )
          .join('\n')
      : 'None'

  const uploadNote = uploadFailure
    ? '\n\nNote: one or more files could not be uploaded. The submission itself was saved.'
    : ''

  const text = `New inquiry

Name: ${safeName}
Email: ${submission.email}
Phone: ${safePhone}
Company: ${safeCompany}
Inquiry type: ${inquiryLabel}
Submitted: ${submittedAt}
Submission ID: ${submission.id}

Message:
${submission.message}

Files (signed links expire in 7 days):
${fileText}${uploadNote}

Reply directly to this email to reach the visitor.`

  const fileHtml =
    files.length > 0
      ? `<ul style="margin:8px 0 0;padding-left:18px;color:#14130f;font-size:14px;line-height:1.8;">${files
          .map(
            (file) =>
              `<li>${escapeHtml(file.filename)} (${formatBytes(file.sizeBytes)})${
                file.url
                  ? ` — <a href="${escapeHtml(file.url)}" style="color:#8a6a2c;">Download</a>`
                  : ' — link unavailable'
              }</li>`
          )
          .join('')}</ul>`
      : '<p style="margin:8px 0 0;color:#6b675d;font-size:14px;">No files uploaded.</p>'

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px;background:#f4f1ea;font-family:Arial,Helvetica,sans-serif;color:#14130f;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e5e0d5;">
    <tr>
      <td style="padding:28px 32px;border-bottom:1px solid #e5e0d5;">
        <p style="margin:0 0 8px;color:#8a6a2c;font-size:10px;letter-spacing:2.2px;text-transform:uppercase;">${escapeHtml(
          SITE.name
        )}</p>
        <h1 style="margin:0;font-family:Georgia,serif;font-weight:400;font-size:26px;line-height:1.25;">New ${escapeHtml(
          inquiryLabel
        )} inquiry</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 32px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${htmlRow('Name', escapeHtml(safeName))}
          ${htmlRow(
            'Email',
            `<a href="mailto:${escapeHtml(submission.email)}" style="color:#8a6a2c;">${escapeHtml(
              submission.email
            )}</a>`
          )}
          ${htmlRow('Phone', escapeHtml(safePhone))}
          ${htmlRow('Company', escapeHtml(safeCompany))}
          ${htmlRow('Inquiry type', escapeHtml(inquiryLabel))}
          ${htmlRow('Submitted', escapeHtml(submittedAt))}
        </table>

        <h2 style="margin:26px 0 8px;font-family:Georgia,serif;font-weight:400;font-size:20px;">Message</h2>
        <div style="white-space:pre-wrap;color:#14130f;font-size:15px;line-height:1.7;">${escapeHtml(
          submission.message
        )}</div>

        <h2 style="margin:26px 0 8px;font-family:Georgia,serif;font-weight:400;font-size:20px;">Files</h2>
        ${fileHtml}
        <p style="margin:10px 0 0;color:#6b675d;font-size:12px;line-height:1.6;">Signed links expire in 7 days. Files are not attached to this email.${
          uploadFailure
            ? ' One or more files could not be uploaded, but the submission was saved.'
            : ''
        }</p>
      </td>
    </tr>
    <tr>
      <td style="padding:18px 32px;border-top:1px solid #e5e0d5;color:#6b675d;font-size:11px;line-height:1.6;">
        Submission ID: ${escapeHtml(submission.id)} · Reply directly to this email to reach the visitor.
      </td>
    </tr>
  </table>
</body>
</html>`

  return { subject, text, html }
}

export function buildAutoConfirmationEmail(
  submission: Pick<SubmissionSummary, 'type' | 'name'>
): NotificationEmail {
  const inquiryLabel = getInquiryLabel(submission.type)
  const safeName = sanitizeHeader(submission.name).slice(0, 120)
  const subject = `We received your message — ${SITE.name}`

  const text = `Hi ${safeName},

Thank you for contacting ${SITE.legalName}. We've received your ${inquiryLabel.toLowerCase()} inquiry and will reply within one business day.

If you need to reach us sooner, call ${SITE.phone}.

${SITE.name}
${SITE.tagline}`

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px;background:#f4f1ea;font-family:Arial,Helvetica,sans-serif;color:#14130f;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e0d5;">
    <tr>
      <td style="padding:32px;">
        <p style="margin:0 0 8px;color:#8a6a2c;font-size:10px;letter-spacing:2.2px;text-transform:uppercase;">${escapeHtml(
          SITE.name
        )}</p>
        <h1 style="margin:0 0 18px;font-family:Georgia,serif;font-weight:400;font-size:26px;line-height:1.25;">Thank you, ${escapeHtml(
          safeName
        )}.</h1>
        <p style="margin:0 0 14px;font-size:15px;line-height:1.7;">We&rsquo;ve received your ${escapeHtml(
          inquiryLabel.toLowerCase()
        )} inquiry and will reply within one business day.</p>
        <p style="margin:0;font-size:15px;line-height:1.7;">If you need to reach us sooner, call <a href="${SITE.phoneHref}" style="color:#8a6a2c;">${escapeHtml(
          SITE.phone
        )}</a>.</p>
        <p style="margin:28px 0 0;padding-top:18px;border-top:1px solid #e5e0d5;color:#6b675d;font-size:12px;line-height:1.6;">${escapeHtml(
          SITE.legalName
        )}<br>${escapeHtml(SITE.tagline)}</p>
      </td>
    </tr>
  </table>
</body>
</html>`

  return { subject, text, html }
}
