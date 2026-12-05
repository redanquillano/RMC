import 'server-only'
import { Resend } from 'resend'
import type { MailResult, OutgoingMail } from './types'

let client: Resend | null = null

export async function sendWithResend(mail: OutgoingMail): Promise<MailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) throw new Error('RESEND_API_KEY is not configured.')

  if (!client) client = new Resend(apiKey)

  const { data, error } = await client.emails.send({
    from: mail.from,
    to: mail.to,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
    replyTo: mail.replyTo,
    attachments: mail.attachments?.map((attachment) => ({
      filename: attachment.filename,
      contentType: attachment.contentType,
      content: attachment.content,
    })),
  })

  if (error) {
    throw new Error(`Resend rejected the email: ${error.message}`)
  }

  return { id: data?.id }
}
