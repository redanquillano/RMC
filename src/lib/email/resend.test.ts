// @vitest-environment node
import { beforeEach, describe, expect, test, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  send: vi.fn(),
  constructor: vi.fn(),
}))

vi.mock('server-only', () => ({}))
vi.mock('resend', () => ({
  Resend: class {
    emails = { send: mocks.send }

    constructor(apiKey: string) {
      mocks.constructor(apiKey)
    }
  },
}))

const mail = {
  from: 'Ruko Management <notifications@example.com>',
  to: ['outlook-inbox@example.com'],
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

beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
  vi.unstubAllEnvs()
  vi.stubEnv('RESEND_API_KEY', 're_test_key')
  mocks.send.mockResolvedValue({ data: { id: 'email-1' }, error: null })
})

describe('sendWithResend', () => {
  test('sends the expected payload with Reply-To and attachments', async () => {
    const { sendWithResend } = await import('./resend')
    const result = await sendWithResend(mail)

    expect(result).toEqual({ id: 'email-1' })
    expect(mocks.constructor).toHaveBeenCalledWith('re_test_key')
    expect(mocks.send).toHaveBeenCalledWith({
      from: 'Ruko Management <notifications@example.com>',
      to: ['outlook-inbox@example.com'],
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
    })
  })

  test('fails clearly when RESEND_API_KEY is missing', async () => {
    vi.stubEnv('RESEND_API_KEY', '')

    const { sendWithResend } = await import('./resend')

    await expect(sendWithResend(mail)).rejects.toThrow(/RESEND_API_KEY/)
    expect(mocks.send).not.toHaveBeenCalled()
  })

  test('throws when Resend rejects the email', async () => {
    mocks.send.mockResolvedValue({ data: null, error: { message: 'invalid key' } })

    const { sendWithResend } = await import('./resend')

    await expect(sendWithResend(mail)).rejects.toThrow(/Resend rejected the email/)
  })
})
