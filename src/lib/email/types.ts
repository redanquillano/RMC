export type MailAttachment = {
  filename: string
  contentType: string
  content: Buffer
}

export type MailMessage = {
  to: string | string[]
  subject: string
  text: string
  html: string
  replyTo?: string
  attachments?: MailAttachment[]
}

export type OutgoingMail = {
  from: string
  to: string[]
  subject: string
  text: string
  html: string
  replyTo?: string
  attachments?: MailAttachment[]
}

export type MailResult = {
  id?: string
}
