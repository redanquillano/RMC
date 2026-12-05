// @vitest-environment node
import { beforeEach, describe, expect, test, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  sendMail: vi.fn(),
  createTransport: vi.fn(),
}))

vi.mock('server-only', () => ({}))
vi.mock('nodemailer', () => ({
  default: { createTransport: mocks.createTransport },
}))

const mail = {
  from: 'Ruko Management <notifications@example.com>',
  to: ['outlook-inbox@example.com', 'owner@example.com'],
  subject: 'New inquiry',
  text: 'Plain text body',
  html: '<p>HTML body</p>',
  replyTo: 'visitor@example.com',
  attachments: [
    {
      filename: 'capability.pdf',
      contentType: 'application/pdf',
      content: Buffer.from('%PDF-1.7'),
    },
  ],
}

function setLocalSmtpEnv() {
  vi.stubEnv('SMTP_HOST', '127.0.0.1')
  vi.stubEnv('SMTP_PORT', '2525')
  vi.stubEnv('SMTP_SECURE', 'false')
}

beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
  vi.unstubAllEnvs()
  mocks.sendMail.mockResolvedValue({ messageId: 'message-1' })
  mocks.createTransport.mockReturnValue({ sendMail: mocks.sendMail })
})

describe('sendWithSmtp', () => {
  test('creates a local transport without credentials', async () => {
    setLocalSmtpEnv()

    const { sendWithSmtp } = await import('./smtp')
    await sendWithSmtp(mail)

    expect(mocks.createTransport).toHaveBeenCalledWith({
      host: '127.0.0.1',
      port: 2525,
      secure: false,
    })
  })

  test('defaults to port 2525 and no TLS when omitted', async () => {
    vi.stubEnv('SMTP_HOST', '127.0.0.1')

    const { sendWithSmtp } = await import('./smtp')
    await sendWithSmtp(mail)

    expect(mocks.createTransport).toHaveBeenCalledWith({
      host: '127.0.0.1',
      port: 2525,
      secure: false,
    })
  })

  test('supports implicit TLS on request', async () => {
    setLocalSmtpEnv()
    vi.stubEnv('SMTP_PORT', '465')
    vi.stubEnv('SMTP_SECURE', 'true')

    const { sendWithSmtp } = await import('./smtp')
    await sendWithSmtp(mail)

    expect(mocks.createTransport).toHaveBeenCalledWith({
      host: '127.0.0.1',
      port: 465,
      secure: true,
    })
  })

  test('passes From, recipients, Reply-To, and attachments to Nodemailer', async () => {
    setLocalSmtpEnv()

    const { sendWithSmtp } = await import('./smtp')
    const result = await sendWithSmtp(mail)

    expect(result).toEqual({ id: 'message-1' })
    expect(mocks.sendMail).toHaveBeenCalledWith({
      from: 'Ruko Management <notifications@example.com>',
      to: 'outlook-inbox@example.com, owner@example.com',
      subject: 'New inquiry',
      text: 'Plain text body',
      html: '<p>HTML body</p>',
      replyTo: 'visitor@example.com',
      attachments: mail.attachments,
    })
  })

  test('fails clearly when SMTP_HOST is missing', async () => {
    const { sendWithSmtp } = await import('./smtp')

    await expect(sendWithSmtp(mail)).rejects.toThrow(/SMTP_HOST/)
    expect(mocks.createTransport).not.toHaveBeenCalled()
  })

  test('rejects an invalid SMTP port', async () => {
    setLocalSmtpEnv()
    vi.stubEnv('SMTP_PORT', 'not-a-port')

    const { sendWithSmtp } = await import('./smtp')

    await expect(sendWithSmtp(mail)).rejects.toThrow(/SMTP_PORT/)
    expect(mocks.createTransport).not.toHaveBeenCalled()
  })

  test('rejects an invalid SMTP_SECURE value', async () => {
    setLocalSmtpEnv()
    vi.stubEnv('SMTP_SECURE', 'yes')

    const { sendWithSmtp } = await import('./smtp')

    await expect(sendWithSmtp(mail)).rejects.toThrow(/SMTP_SECURE/)
    expect(mocks.createTransport).not.toHaveBeenCalled()
  })
})
