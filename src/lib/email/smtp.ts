import 'server-only'
import nodemailer, { type Transporter } from 'nodemailer'
import type { MailResult, OutgoingMail } from './types'

let transporter: Transporter | null = null

function getTransporter(): Transporter {
  if (transporter) return transporter

  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com'
  const port = Number(process.env.SMTP_PORT || 465)
  const secure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE.toLowerCase() === 'true'
    : port === 465
  const user = process.env.GMAIL_USER?.trim()
  const pass = process.env.GMAIL_APP_PASSWORD

  if (host === 'smtp.gmail.com' && (!user || !pass)) {
    throw new Error('GMAIL_USER and GMAIL_APP_PASSWORD are required for Gmail SMTP.')
  }

  // Local test SMTP servers usually do not require auth. Gmail always does.
  const useAuth = Boolean(
    user && pass && (host === 'smtp.gmail.com' || process.env.SMTP_AUTH === 'true')
  )

  transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: useAuth && user && pass ? { user, pass } : undefined,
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
  })

  return { id: info.messageId }
}
