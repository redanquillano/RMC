// @vitest-environment node
import { beforeEach, describe, expect, test, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  sendWithSmtp: vi.fn(),
  sendWithResend: vi.fn(),
}))

vi.mock('server-only', () => ({}))
vi.mock('./smtp', () => ({ sendWithSmtp: mocks.sendWithSmtp }))
vi.mock('./resend', () => ({ sendWithResend: mocks.sendWithResend }))

import { sendMail } from './index'

function message(overrides: Partial<Parameters<typeof sendMail>[0]> = {}) {
  return {
    to: ['team@example.com'],
    subject: 'New inquiry',
    text: 'Plain text body',
    html: '<p>HTML body</p>',
    ...overrides,
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.unstubAllEnvs()
  vi.stubEnv('EMAIL_PROVIDER', 'smtp')
  vi.stubEnv('EMAIL_FROM', 'Ruko Management <notifications@example.com>')
  vi.stubEnv('RESEND_API_KEY', 're_test_key')
  mocks.sendWithSmtp.mockResolvedValue({ id: 'smtp-1' })
  mocks.sendWithResend.mockResolvedValue({ id: 'resend-1' })
})

describe('sendMail', () => {
  test('uses EMAIL_FROM as From and the visitor only as Reply-To', async () => {
    const result = await sendMail(
      message({
        replyTo: 'visitor@example.com',
        attachments: [
          {
            filename: 'capability.pdf',
            contentType: 'application/pdf',
            content: Buffer.from('%PDF-1.7'),
          },
        ],
      })
    )

    expect(result).toEqual({ id: 'smtp-1' })
    expect(mocks.sendWithSmtp).toHaveBeenCalledWith({
      from: 'Ruko Management <notifications@example.com>',
      to: ['team@example.com'],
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

  test('strips CR/LF from the subject and Reply-To to prevent header injection', async () => {
    await sendMail(
      message({
        subject: 'New inquiry\r\nBcc: attacker@example.com',
        replyTo: 'visitor@example.com\r\nBcc: attacker@example.com',
      })
    )

    const outgoing = mocks.sendWithSmtp.mock.calls[0][0]
    expect(outgoing.subject).toBe('New inquiry Bcc: attacker@example.com')
    expect(outgoing.replyTo).toBe('visitor@example.com Bcc: attacker@example.com')
    expect(outgoing.subject).not.toMatch(/[\r\n]/)
    expect(outgoing.replyTo).not.toMatch(/[\r\n]/)
  })

  test('selects the Resend adapter when configured', async () => {
    vi.stubEnv('EMAIL_PROVIDER', 'resend')

    const result = await sendMail(message())

    expect(result).toEqual({ id: 'resend-1' })
    expect(mocks.sendWithResend).toHaveBeenCalledTimes(1)
    expect(mocks.sendWithSmtp).not.toHaveBeenCalled()
  })

  test('fails safely when EMAIL_FROM is missing', async () => {
    vi.stubEnv('EMAIL_FROM', '')

    await expect(sendMail(message())).rejects.toThrow(/EMAIL_FROM/)
    expect(mocks.sendWithSmtp).not.toHaveBeenCalled()
  })

  test('rejects an empty subject', async () => {
    await expect(sendMail(message({ subject: '  ' }))).rejects.toThrow(/empty subject/)
    expect(mocks.sendWithSmtp).not.toHaveBeenCalled()
  })

  test('rejects a recipient that is not an email address', async () => {
    await expect(sendMail(message({ to: ['not-an-address'] }))).rejects.toThrow(/valid recipient/)
    expect(mocks.sendWithSmtp).not.toHaveBeenCalled()
  })
})
