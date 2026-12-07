import 'server-only'
import { escapeHtml, sanitizeHeader } from '@/lib/email/sanitize'
import { SITE } from '@/lib/site'
import { CAREERS_APPLICATION_SUBJECT_PREFIX, CAREERS_SUBMISSION_TYPE } from '../schema'

export type CareersApplicationEmailInput = {
  fullName: string
  email: string
  /** Canonical, approved position title from `POSITIONS`. */
  position: string
  /** Sanitized display name of the attached resume. */
  resumeFilename: string
  createdAt: string
}

export type NotificationEmail = {
  subject: string
  text: string
  html: string
}

const MAX_NAME = 120
const MAX_POSITION = 160

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/New_York',
  }).format(date)
}

function htmlRow(label: string, value: string): string {
  return `<tr><td style="width:170px;padding:6px 12px 6px 0;color:#6b675d;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;vertical-align:top;">${label}</td><td style="padding:6px 0;color:#14130f;font-size:15px;line-height:1.6;">${value}</td></tr>`
}

/**
 * Careers application notification to the configured Outlook recipient.
 *
 * Consistent, predictable field labels (mirrored in text + HTML) so the
 * client's future Outlook -> Power Automate -> SharePoint automation can parse
 * them. The resume is attached as a real email attachment by the caller; the
 * body only names it. No recruitment field overlaps with general inquiries.
 */
export function buildCareersApplicationEmail(
  application: CareersApplicationEmailInput
): NotificationEmail {
  const safeName = sanitizeHeader(application.fullName).slice(0, MAX_NAME)
  const safeEmail = sanitizeHeader(application.email)
  const safePosition = sanitizeHeader(application.position).slice(0, MAX_POSITION)
  const safeResume = sanitizeHeader(application.resumeFilename)
  const submittedAt = formatDate(application.createdAt)

  // Subject: [CAREERS APPLICATION] - {Position} - {Applicant Name}
  const subject = `${CAREERS_APPLICATION_SUBJECT_PREFIX} - ${safePosition} - ${safeName}`

  const text = `Submission Type: ${CAREERS_SUBMISSION_TYPE}
Full Name: ${safeName}
Email Address: ${safeEmail}
Position Applying For: ${safePosition}
Resume Attachment: ${safeResume}
Submitted: ${submittedAt}

The applicant's resume is attached to this email.

Reply directly to this email to reach the applicant.`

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
        <h1 style="margin:0;font-family:Georgia,serif;font-weight:400;font-size:26px;line-height:1.25;">New careers application</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 32px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${htmlRow('Submission Type', escapeHtml(CAREERS_SUBMISSION_TYPE))}
          ${htmlRow('Full Name', escapeHtml(safeName))}
          ${htmlRow(
            'Email Address',
            `<a href="mailto:${escapeHtml(safeEmail)}" style="color:#8a6a2c;">${escapeHtml(safeEmail)}</a>`
          )}
          ${htmlRow('Position Applying For', escapeHtml(safePosition))}
          ${htmlRow('Resume Attachment', escapeHtml(safeResume))}
          ${htmlRow('Submitted', escapeHtml(submittedAt))}
        </table>
        <p style="margin:18px 0 0;color:#6b675d;font-size:12px;line-height:1.6;">The applicant's resume is attached to this email.</p>
      </td>
    </tr>
    <tr>
      <td style="padding:18px 32px;border-top:1px solid #e5e0d5;color:#6b675d;font-size:11px;line-height:1.6;">
        Reply directly to this email to reach the applicant.
      </td>
    </tr>
  </table>
</body>
</html>`

  return { subject, text, html }
}

/** Best-effort confirmation to the applicant. Not part of routing; never undoes notification. */
export function buildCareersConfirmationEmail(
  application: Pick<CareersApplicationEmailInput, 'fullName' | 'position'>
): NotificationEmail {
  const safeName = sanitizeHeader(application.fullName).slice(0, MAX_NAME)
  const safePosition = sanitizeHeader(application.position).slice(0, MAX_POSITION)
  const subject = `We received your application — ${SITE.name}`

  const text = `Hi ${safeName},

Thank you for applying for the ${safePosition} position at ${SITE.legalName}. We've received your application and your resume. Thank you for your interest.

Thank you to all candidates for submitting their resumes. While we carefully review each application, only those selected for an interview will be contacted. We aim to match your skills with the most suitable opportunities as they arise.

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
        <p style="margin:0 0 8px;color:#8a6a2c;font-size:10px;letter-spacing:2.2px;text-transform:uppercase;">${escapeHtml(SITE.name)}</p>
        <h1 style="margin:0 0 18px;font-family:Georgia,serif;font-weight:400;font-size:26px;line-height:1.25;">Thank you, ${escapeHtml(safeName)}.</h1>
        <p style="margin:0 0 14px;font-size:15px;line-height:1.7;">Thank you for applying for the ${escapeHtml(safePosition)} position at ${escapeHtml(SITE.legalName)}. We&rsquo;ve received your application and your resume. Thank you for your interest.</p>
        <p style="margin:0 0 14px;font-size:15px;line-height:1.7;">Thank you to all candidates for submitting their resumes. While we carefully review each application, only those selected for an interview will be contacted. We aim to match your skills with the most suitable opportunities as they arise.</p>
        <p style="margin:0;font-size:15px;line-height:1.7;">If you need to reach us sooner, call <a href="${SITE.phoneHref}" style="color:#8a6a2c;">${escapeHtml(SITE.phone)}</a>.</p>
        <p style="margin:28px 0 0;padding-top:18px;border-top:1px solid #e5e0d5;color:#6b675d;font-size:12px;line-height:1.6;">${escapeHtml(SITE.legalName)}<br>${escapeHtml(SITE.tagline)}</p>
      </td>
    </tr>
  </table>
</body>
</html>`

  return { subject, text, html }
}
