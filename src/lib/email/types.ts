export type MailMessage = {
  to: string | string[]
  subject: string
  text: string
  html: string
  replyTo?: string
}

export type OutgoingMail = {
  from: string
  to: string[]
  subject: string
  text: string
  html: string
  replyTo?: string
}

export type MailResult = {
  id?: string
}
