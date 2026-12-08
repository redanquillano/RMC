// @vitest-environment node
import { beforeEach, describe, expect, test, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const mocks = vi.hoisted(() => ({
  sendMail: vi.fn(),
  getOutlookNotifyRecipients: vi.fn(() => ['outlook-inbox@example.com']),
  verifyTurnstile: vi.fn(async () => true),
  validateUploadedFiles: vi.fn(),
  getPositions: vi.fn(),
  findPositionByTitle: vi.fn(),
}))

vi.mock('@/lib/email', () => ({ sendMail: mocks.sendMail }))
vi.mock('@/lib/env', () => ({ getOutlookNotifyRecipients: mocks.getOutlookNotifyRecipients }))
vi.mock('@/features/contact/server/turnstile', () => ({ verifyTurnstile: mocks.verifyTurnstile }))
vi.mock('@/features/contact/server/files', () => ({
  validateUploadedFiles: mocks.validateUploadedFiles,
}))
vi.mock('@/features/careers/data/positions', () => ({
  getPositions: mocks.getPositions,
  findPositionByTitle: mocks.findPositionByTitle,
}))

import { processCareersApplication } from './careersService'

const LISTED_POSITION = {
  id: 'analyst-1',
  title: 'Analyst I',
  category: 'Analytics',
}

const validResume = {
  displayName: 'resume.pdf',
  extension: 'pdf' as const,
  mimeType: 'application/pdf',
  size: 42,
  buffer: Buffer.from('%PDF-1.7'),
}

function makeForm(overrides: Record<string, string> = {}, includeResume = true) {
  const form = new FormData()
  const base = {
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    position: 'Analyst I',
    website: '',
    turnstileToken: '',
  }
  for (const [key, value] of Object.entries({ ...base, ...overrides })) {
    form.set(key, value)
  }
  if (includeResume) {
    form.append(
      'resume',
      new File([Buffer.from('%PDF-1.7 resume')], 'my-resume.pdf', { type: 'application/pdf' })
    )
  }
  return form
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.getOutlookNotifyRecipients.mockReturnValue(['outlook-inbox@example.com'])
  mocks.verifyTurnstile.mockResolvedValue(true)
  mocks.getPositions.mockReturnValue([LISTED_POSITION])
  mocks.findPositionByTitle.mockReturnValue(LISTED_POSITION)
  mocks.validateUploadedFiles.mockResolvedValue({ ok: true, files: [validResume] })
  mocks.sendMail.mockResolvedValue({ id: 'mail-1' })
})

describe('processCareersApplication', () => {
  test('sends a careers-specific email with a real resume attachment + correct subject', async () => {
    const result = await processCareersApplication({ formData: makeForm() })

    expect(result).toEqual({ status: 'ok' })
    expect(mocks.validateUploadedFiles).toHaveBeenCalledWith(expect.any(Array), {
      allowedExtensions: ['pdf'],
      ignoreDeclaredMimeType: true,
    })
    // notification to Outlook + best-effort confirmation to applicant
    expect(mocks.sendMail).toHaveBeenCalledTimes(2)

    const notification = mocks.sendMail.mock.calls[0][0]
    expect(notification.to).toEqual(['outlook-inbox@example.com'])
    expect(notification.subject).toBe('[CAREERS APPLICATION] - Analyst I - Ada Lovelace')
    expect(notification.replyTo).toBe('ada@example.com')
    // consistent labeled fields
    expect(notification.text).toContain('Submission Type: Careers Application')
    expect(notification.text).toContain('Full Name: Ada Lovelace')
    expect(notification.text).toContain('Email Address: ada@example.com')
    expect(notification.text).toContain('Position Applying For: Analyst I')
    // no general-inquiry mixing
    expect(notification.text).not.toContain('Submission Type: General Inquiry')
    expect(notification.subject.startsWith('[GENERAL INQUIRY]')).toBe(false)
    // actual attachment bytes, not a filename/path/URL
    expect(notification.attachments).toEqual([
      { filename: 'resume.pdf', contentType: 'application/pdf', content: validResume.buffer },
    ])
  })

  test('requires a resume; nothing is sent without exactly one file', async () => {
    const result = await processCareersApplication({ formData: makeForm({}, false) })

    expect(result.status).toBe('files-invalid')
    expect(mocks.sendMail).not.toHaveBeenCalled()
    expect(mocks.validateUploadedFiles).not.toHaveBeenCalled()
  })

  test('rejects invalid resume files and does not send', async () => {
    mocks.validateUploadedFiles.mockResolvedValue({
      ok: false,
      message: 'Only PDF files can be uploaded.',
    })

    const result = await processCareersApplication({ formData: makeForm() })

    expect(result).toEqual({
      status: 'files-invalid',
      message: 'Only PDF files can be uploaded.',
    })
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('rejects a resume over 4 MB before validation or sending', async () => {
    const form = makeForm({}, false)
    const oversize = new Uint8Array(4 * 1024 * 1024 + 1)
    oversize.set(Buffer.from('%PDF-1.7'))
    form.append('resume', new File([oversize], 'large-resume.pdf', { type: 'application/pdf' }))

    const result = await processCareersApplication({ formData: form })

    expect(result).toEqual({ status: 'files-invalid', message: 'Resume must be 4 MB or smaller.' })
    expect(mocks.validateUploadedFiles).not.toHaveBeenCalled()
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('does not accept a filename string or URL instead of a file', async () => {
    const form = makeForm({}, false)
    form.append('resume', '/etc/passwd')
    form.append('resumeFilename', 'fake.pdf')

    const result = await processCareersApplication({ formData: form })

    expect(result.status).toBe('files-invalid')
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('requires full name', async () => {
    const result = await processCareersApplication({ formData: makeForm({ fullName: '' }) })
    expect(result.status).toBe('invalid')
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('requires a valid email', async () => {
    const result = await processCareersApplication({
      formData: makeForm({ email: 'not-an-email' }),
    })
    expect(result.status).toBe('invalid')
    if (result.status === 'invalid')
      expect(result.fields.email).toBe('Enter a valid email address.')
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('requires a position selection', async () => {
    const result = await processCareersApplication({ formData: makeForm({ position: '' }) })
    expect(result.status).toBe('invalid')
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('rejects an unapproved / free-text position even with client data', async () => {
    mocks.findPositionByTitle.mockReturnValue(undefined)

    const result = await processCareersApplication({
      formData: makeForm({ position: 'CEO (self-appointed)' }),
    })

    expect(result.status).toBe('invalid')
    if (result.status === 'invalid') expect(result.fields.position).toBeTruthy()
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('blocks submission when no listed positions exist', async () => {
    mocks.getPositions.mockReturnValue([])

    const result = await processCareersApplication({ formData: makeForm() })

    expect(result).toEqual({ status: 'no-positions' })
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('silently ignores honeypot-filled spam', async () => {
    const result = await processCareersApplication({
      formData: makeForm({ website: 'http://spam.example' }),
    })

    expect(result).toEqual({ status: 'ok' })
    expect(mocks.verifyTurnstile).not.toHaveBeenCalled()
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('rejects a failed Turnstile check', async () => {
    mocks.verifyTurnstile.mockResolvedValue(false)

    const result = await processCareersApplication({ formData: makeForm() })

    expect(result).toEqual({ status: 'turnstile-failed' })
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('returns error when notification email fails; no PII logged', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    mocks.sendMail.mockRejectedValue(new Error('provider secret'))

    const result = await processCareersApplication({ formData: makeForm() })

    expect(result).toEqual({ status: 'error' })
    const logged = JSON.stringify(consoleError.mock.calls)
    expect(logged).not.toContain('Ada Lovelace')
    expect(logged).not.toContain('ada@example.com')
    expect(logged).not.toContain('provider secret')
    consoleError.mockRestore()
  })

  test('still succeeds when only the applicant confirmation fails', async () => {
    mocks.sendMail.mockResolvedValueOnce({ id: 'mail-1' }).mockRejectedValueOnce(new Error('x'))

    const result = await processCareersApplication({ formData: makeForm() })

    expect(result).toEqual({ status: 'ok' })
  })

  test('returns error when recipients are not configured', async () => {
    mocks.getOutlookNotifyRecipients.mockImplementation(() => {
      throw new Error('OUTLOOK_NOTIFY_EMAIL is not configured.')
    })

    const result = await processCareersApplication({ formData: makeForm() })

    expect(result).toEqual({ status: 'error' })
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })
})
