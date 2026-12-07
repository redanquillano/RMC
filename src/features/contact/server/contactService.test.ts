// @vitest-environment node
import { beforeEach, describe, expect, test, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const mocks = vi.hoisted(() => ({
  sendMail: vi.fn(),
  getOutlookNotifyRecipients: vi.fn(() => ['outlook-inbox@example.com']),
  verifyTurnstile: vi.fn(async () => true),
  validateUploadedFiles: vi.fn(),
}))

vi.mock('@/lib/email', () => ({ sendMail: mocks.sendMail }))
vi.mock('@/lib/env', () => ({ getOutlookNotifyRecipients: mocks.getOutlookNotifyRecipients }))
vi.mock('./turnstile', () => ({ verifyTurnstile: mocks.verifyTurnstile }))
vi.mock('./files', () => ({ validateUploadedFiles: mocks.validateUploadedFiles }))

import { processContactSubmission } from './contactService'

function makeForm(overrides: Record<string, string> = {}) {
  const form = new FormData()
  const base = {
    type: 'consultation',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    phone: '',
    company: '',
    message: 'We would like to discuss acquisition support for an upcoming program.',
    website: '',
    turnstileToken: '',
  }
  for (const [key, value] of Object.entries({ ...base, ...overrides })) {
    form.set(key, value)
  }
  return form
}

const validFile = {
  displayName: 'capability.pdf',
  extension: 'pdf' as const,
  mimeType: 'application/pdf',
  size: 42,
  buffer: Buffer.from('%PDF-1.7'),
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.getOutlookNotifyRecipients.mockReturnValue(['outlook-inbox@example.com'])
  mocks.verifyTurnstile.mockResolvedValue(true)
  mocks.validateUploadedFiles.mockResolvedValue({ ok: true, files: [] })
  mocks.sendMail.mockResolvedValue({ id: 'mail-1' })
})

describe('processContactSubmission', () => {
  test('accepts a honeypot submission without validating or mailing', async () => {
    const result = await processContactSubmission({
      formData: makeForm({ website: 'https://spam.example' }),
    })

    expect(result).toEqual({ status: 'ok' })
    expect(mocks.verifyTurnstile).not.toHaveBeenCalled()
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('returns field errors for an invalid email without mailing', async () => {
    const result = await processContactSubmission({
      formData: makeForm({ email: 'not-an-email' }),
    })

    expect(result.status).toBe('invalid')
    if (result.status === 'invalid') {
      expect(result.fields.email).toBe('Enter a valid email address.')
    }
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('rejects a failed Turnstile check before reading files', async () => {
    mocks.verifyTurnstile.mockResolvedValue(false)

    const result = await processContactSubmission({ formData: makeForm() })

    expect(result).toEqual({ status: 'turnstile-failed' })
    expect(mocks.validateUploadedFiles).not.toHaveBeenCalled()
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('returns a safe file error and does not send email', async () => {
    mocks.validateUploadedFiles.mockResolvedValue({
      ok: false,
      message: 'Only PDF, DOC, or DOCX files can be uploaded.',
    })

    const result = await processContactSubmission({ formData: makeForm() })

    expect(result).toEqual({
      status: 'files-invalid',
      message: 'Only PDF, DOC, or DOCX files can be uploaded.',
    })
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('returns an error when notification recipients are not configured', async () => {
    mocks.getOutlookNotifyRecipients.mockImplementation(() => {
      throw new Error('OUTLOOK_NOTIFY_EMAIL is not configured.')
    })

    const result = await processContactSubmission({ formData: makeForm() })

    expect(result).toEqual({ status: 'error' })
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('rejects the recruitment "resume" inquiry type and never mails', async () => {
    const result = await processContactSubmission({
      formData: makeForm({
        type: 'resume',
        message: 'I would like to apply for this verified role with my resume attached.',
        position: '  Software\r\nEngineer II  ',
      }),
    })

    expect(result.status).toBe('invalid')
    expect(mocks.sendMail).not.toHaveBeenCalled()
    // Recruitment fields are not read or forwarded.
    expect(JSON.stringify(result)).not.toContain('Software Engineer')
  })

  test('preserves optional general-inquiry attachments', async () => {
    mocks.validateUploadedFiles.mockResolvedValue({ ok: true, files: [validFile] })

    const result = await processContactSubmission({ formData: makeForm() })

    expect(result).toEqual({ status: 'ok' })
    const notification = mocks.sendMail.mock.calls[0][0]
    expect(notification.text).toContain('Submission Type: General Inquiry')
    expect(notification.text).not.toContain('Position applied for')
    expect(notification.attachments).toEqual([
      { filename: 'capability.pdf', contentType: 'application/pdf', content: validFile.buffer },
    ])
    expect(notification.replyTo).toBe('ada@example.com')
  })

  test('emails the team with attachments and Reply-To, then auto-confirms', async () => {
    mocks.validateUploadedFiles.mockResolvedValue({ ok: true, files: [validFile] })

    const result = await processContactSubmission({
      formData: makeForm({ phone: '  +1 804 555 0100 ', company: '  Analytical Engines ' }),
    })

    expect(result).toEqual({ status: 'ok' })

    expect(mocks.sendMail).toHaveBeenCalledTimes(2)
    const notification = mocks.sendMail.mock.calls[0][0]
    expect(notification.to).toEqual(['outlook-inbox@example.com'])
    expect(notification.replyTo).toBe('ada@example.com')
    expect(notification.subject).toBe('[GENERAL INQUIRY] - Free consultation')
    expect(notification.text).toContain('+1 804 555 0100')
    expect(notification.text).toContain('Attached files:\n- capability.pdf')
    expect(notification.attachments).toEqual([
      {
        filename: 'capability.pdf',
        contentType: 'application/pdf',
        content: validFile.buffer,
      },
    ])

    const confirmation = mocks.sendMail.mock.calls[1][0]
    expect(confirmation.to).toBe('ada@example.com')
    expect(confirmation.replyTo).toBe('outlook-inbox@example.com')
    expect(confirmation.attachments).toBeUndefined()
  })

  test('returns an error and skips the confirmation when the notification fails', async () => {
    mocks.sendMail.mockRejectedValueOnce(new Error('provider rejected the message'))

    const result = await processContactSubmission({ formData: makeForm() })

    expect(result).toEqual({ status: 'error' })
    expect(mocks.sendMail).toHaveBeenCalledTimes(1)
    expect(mocks.sendMail.mock.calls[0][0].to).toEqual(['outlook-inbox@example.com'])
  })

  test('still succeeds when only the auto-confirmation fails', async () => {
    mocks.sendMail
      .mockResolvedValueOnce({ id: 'mail-1' })
      .mockRejectedValueOnce(new Error('confirmation rejected'))

    const result = await processContactSubmission({ formData: makeForm() })

    expect(result).toEqual({ status: 'ok' })
    expect(mocks.sendMail).toHaveBeenCalledTimes(2)
  })
})
