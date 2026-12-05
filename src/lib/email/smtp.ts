import 'server-only'
import nodemailer, { type Transporter } from 'nodemailer'
import type { MailResult, OutgoingMail } from './types'

let transporter: Transporter | null = null

function getPort(): number {
  const raw = process.env.SMTP_PORT?.trim()
  const port = raw ? Number(raw) : 2525
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('SMTP_PORT must be a port number between 1 and 65535.')
  }
  return port
}

function getHost(): string {
  const host = process.env.SMTP_HOST?.trim()
  if (!host) {
    throw new Error('SMTP_HOST is required for the local SMTP adapter.')
  }
  return host
}

function getSecure(): boolean {
  const raw = process.env.SMTP_SECURE?.trim().toLowerCase()
  if (!raw) return false
  if (raw !== 'true' && raw !== 'false') {
    throw new Error('SMTP_SECURE must be "true" or "false".')
  }
  return raw === 'true'
}

function getTransporter(): Transporter {
  if (transporter) return transporter

  // Local-catcher adapter only. Production delivery uses Resend, so no SMTP
  // credentials are read, stored, or required.
  transporter = nodemailer.createTransport({
    host: getHost(),
    port: getPort(),
    secure: getSecure(),
  })

  return transporter
}

export async function sendWithSmtp(mail: OutgoingMail): Promise<MailResult> {
  const info = await getTransporter().sendMail({
    from: mail.from,
    to: mail.to.join(', '),
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
    replyTo: mail.replyTo,
    attachments: mail.attachments?.map((attachment) => ({
      filename: attachment.filename,
      content: attachment.content,
      contentType: attachment.contentType,
    })),
  })

  return { id: info.messageId }
}
