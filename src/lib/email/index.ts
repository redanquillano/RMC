import 'server-only'
import { getEmailFrom, getEmailProvider } from '@/lib/env'
import { sanitizeHeader } from './sanitize'
import type { MailMessage, MailResult, OutgoingMail } from './types'

export type { MailAttachment, MailMessage, MailResult } from './types'

/**
 * Provider-agnostic mail entry point.
 *
 * Deliverability invariants:
 * - `From` is always EMAIL_FROM (our verified domain), never the visitor.
 * - The visitor goes in Reply-To.
 * - Every header value is stripped of CR/LF before it reaches a provider.
 */
export async function sendMail(message: MailMessage): Promise<MailResult> {
  const from = sanitizeHeader(getEmailFrom())
  const subject = sanitizeHeader(message.subject).slice(0, 200)
  if (!subject) throw new Error('Refusing to send an email with an empty subject.')

  const recipients = (Array.isArray(message.to) ? message.to : [message.to])
    .flatMap((value) => value.split(','))
    .map((value) => sanitizeHeader(value))
    .filter(Boolean)

  if (recipients.length === 0 || recipients.some((value) => !value.includes('@'))) {
    throw new Error('Refusing to send an email without a valid recipient.')
  }

  if (!message.text.trim() || !message.html.trim()) {
    throw new Error('Every email must include both a plain-text and an HTML version.')
  }

  const rawReplyTo = message.replyTo ? sanitizeHeader(message.replyTo) : ''
  const replyTo = rawReplyTo.includes('@') ? rawReplyTo : undefined

  const outgoing: OutgoingMail = {
    from,
    to: recipients,
    subject,
    text: message.text,
    html: message.html,
    replyTo,
    attachments: message.attachments,
  }

  const provider = getEmailProvider()
  if (provider === 'resend') {
    const { sendWithResend } = await import('./resend')
    return sendWithResend(outgoing)
  }

  const { sendWithSmtp } = await import('./smtp')
  return sendWithSmtp(outgoing)
}
