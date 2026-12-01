// @vitest-environment node
import { beforeEach, describe, expect, test, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const mocks = vi.hoisted(() => ({
  sendMail: vi.fn(),
  getNotifyRecipients: vi.fn(() => ['team@example.com']),
  createAdminClient: vi.fn(),
  verifyTurnstile: vi.fn(async () => true),
  validateUploadedFiles: vi.fn(),
}))

vi.mock('@/lib/email', () => ({ sendMail: mocks.sendMail }))
vi.mock('@/lib/env', () => ({ getNotifyRecipients: mocks.getNotifyRecipients }))
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient: mocks.createAdminClient }))
vi.mock('./turnstile', () => ({ verifyTurnstile: mocks.verifyTurnstile }))
vi.mock('./files', () => ({ validateUploadedFiles: mocks.validateUploadedFiles }))

import { processContactSubmission } from './contactService'

type SupabaseConfig = {
  count?: number | null
  rateError?: unknown
  insertData?: { id: string; created_at: string } | null
  insertError?: unknown
  updateError?: unknown
  uploadError?: unknown
  fileInsertError?: unknown
  signedError?: unknown
}

function createSupabaseMock(config: SupabaseConfig = {}) {
  const calls = {
    inserts: [] as Record<string, unknown>[],
    updates: [] as Record<string, unknown>[],
    uploads: [] as { path: string; options: unknown }[],
    fileInserts: [] as Record<string, unknown>[],
    signed: [] as { path: string; ttl: number }[],
    removes: [] as string[][],
  }

  const chain = (result: Record<string, unknown>) => {
    const value: Record<string, unknown> = {
      select: () => value,
      eq: () => value,
      gte: () => value,
      single: () => Promise.resolve(result),
      then: (onFulfilled: unknown, onRejected: unknown) =>
        Promise.resolve(result).then(
          onFulfilled as (value: unknown) => unknown,
          onRejected as (reason: unknown) => unknown
        ),
    }
    return value
  }

  const submissions = {
    select: vi.fn(() => chain({ count: config.count ?? 0, error: config.rateError ?? null })),
    insert: vi.fn((values: Record<string, unknown>) => {
      calls.inserts.push(values)
      return chain({
        data:
          config.insertData === undefined
            ? { id: 'sub-1', created_at: '2026-11-28T12:00:00.000Z' }
            : config.insertData,
        error: config.insertError ?? null,
      })
    }),
    update: vi.fn((values: Record<string, unknown>) => {
      calls.updates.push(values)
      return chain({ error: config.updateError ?? null })
    }),
  }

  const submissionFiles = {
    insert: vi.fn((values: Record<string, unknown>) => {
      calls.fileInserts.push(values)
      return chain({ error: config.fileInsertError ?? null })
    }),
  }

  const storage = {
    from: vi.fn(() => ({
      upload: vi.fn(async (path: string, _buffer: Buffer, options: unknown) => {
        calls.uploads.push({ path, options })
        return { error: config.uploadError ?? null }
      }),
      createSignedUrl: vi.fn(async (path: string, ttl: number) => {
        calls.signed.push({ path, ttl })
        return config.signedError
          ? { data: null, error: config.signedError }
          : { data: { signedUrl: `https://files.example.test/${path}` }, error: null }
      }),
      remove: vi.fn(async (paths: string[]) => {
        calls.removes.push(paths)
        return { error: null }
      }),
    })),
  }

  const client = {
    from: vi.fn((table: string) => {
      if (table === 'submissions') return submissions
      if (table === 'submission_files') return submissionFiles
      throw new Error(`Unexpected table ${table}`)
    }),
    storage,
  }

  return { client, calls }
}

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
  storageName: 'capability.pdf',
  extension: 'pdf' as const,
  mimeType: 'application/pdf',
  size: 42,
  buffer: Buffer.from('%PDF-1.7'),
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.getNotifyRecipients.mockReturnValue(['team@example.com'])
  mocks.verifyTurnstile.mockResolvedValue(true)
  mocks.validateUploadedFiles.mockResolvedValue({ ok: true, files: [] })
  mocks.sendMail.mockResolvedValue({ id: 'mail-1' })
  mocks.createAdminClient.mockReturnValue(createSupabaseMock().client)
})

describe('processContactSubmission', () => {
  test('accepts a honeypot submission without touching the database or mailer', async () => {
    const result = await processContactSubmission({
      formData: makeForm({ website: 'https://spam.example' }),
      ipHash: 'hash',
    })

    expect(result).toEqual({ status: 'ok' })
    expect(mocks.createAdminClient).not.toHaveBeenCalled()
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('returns field errors for an invalid email without touching the database', async () => {
    const result = await processContactSubmission({
      formData: makeForm({ email: 'not-an-email' }),
      ipHash: 'hash',
    })

    expect(result.status).toBe('invalid')
    if (result.status === 'invalid') {
      expect(result.fields.email).toBe('Enter a valid email address.')
    }
    expect(mocks.createAdminClient).not.toHaveBeenCalled()
  })

  test('rejects a failed Turnstile check before the rate limit query', async () => {
    mocks.verifyTurnstile.mockResolvedValue(false)

    const result = await processContactSubmission({
      formData: makeForm(),
      ipHash: 'hash',
    })

    expect(result).toEqual({ status: 'turnstile-failed' })
    expect(mocks.createAdminClient).not.toHaveBeenCalled()
  })

  test('rate limits after five submissions in the window', async () => {
    const { client, calls } = createSupabaseMock({ count: 5 })
    mocks.createAdminClient.mockReturnValue(client)

    const result = await processContactSubmission({
      formData: makeForm(),
      ipHash: 'hash',
    })

    expect(result).toEqual({ status: 'rate-limited' })
    expect(calls.inserts).toHaveLength(0)
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('returns a safe file error and does not save the submission', async () => {
    const { client, calls } = createSupabaseMock({ count: 0 })
    mocks.createAdminClient.mockReturnValue(client)
    mocks.validateUploadedFiles.mockResolvedValue({
      ok: false,
      message: 'Only PDF, DOC, or DOCX files can be uploaded.',
    })

    const result = await processContactSubmission({
      formData: makeForm(),
      ipHash: 'hash',
    })

    expect(result).toEqual({
      status: 'files-invalid',
      message: 'Only PDF, DOC, or DOCX files can be uploaded.',
    })
    expect(calls.inserts).toHaveLength(0)
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })

  test('saves first, uploads privately, emails the team, and auto-confirms', async () => {
    const { client, calls } = createSupabaseMock({ count: 0 })
    mocks.createAdminClient.mockReturnValue(client)
    mocks.validateUploadedFiles.mockResolvedValue({ ok: true, files: [validFile] })

    const result = await processContactSubmission({
      formData: makeForm({ phone: '  +1 804 555 0100 ', company: '  Analytical Engines ' }),
      ipHash: 'ip-hash',
    })

    expect(result).toEqual({ status: 'ok' })
    expect(calls.inserts).toHaveLength(1)
    expect(calls.inserts[0]).toMatchObject({
      type: 'consultation',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      phone: '+1 804 555 0100',
      company: 'Analytical Engines',
      ip_hash: 'ip-hash',
    })

    expect(calls.uploads).toHaveLength(1)
    expect(calls.uploads[0].path).toBe('submissions/sub-1/capability.pdf')
    expect(calls.fileInserts).toHaveLength(1)
    expect(calls.signed).toEqual([
      { path: 'submissions/sub-1/capability.pdf', ttl: 60 * 60 * 24 * 7 },
    ])

    expect(mocks.sendMail).toHaveBeenCalledTimes(2)
    const notification = mocks.sendMail.mock.calls[0][0]
    expect(notification.to).toEqual(['team@example.com'])
    expect(notification.replyTo).toBe('ada@example.com')
    expect(notification.subject).toContain('New inquiry from Ada Lovelace')
    expect(notification.text).toContain(
      'https://files.example.test/submissions/sub-1/capability.pdf'
    )

    const confirmation = mocks.sendMail.mock.calls[1][0]
    expect(confirmation.to).toBe('ada@example.com')
    expect(confirmation.replyTo).toBe('team@example.com')

    expect(calls.updates).toContainEqual({ email_status: 'sent', email_error: null })
  })

  test('keeps the submission when the notification email fails and still auto-confirms', async () => {
    const { client, calls } = createSupabaseMock({ count: 0 })
    mocks.createAdminClient.mockReturnValue(client)
    mocks.sendMail
      .mockRejectedValueOnce(new Error('provider rejected the message'))
      .mockResolvedValueOnce({ id: 'mail-2' })

    const result = await processContactSubmission({
      formData: makeForm(),
      ipHash: 'ip-hash',
    })

    expect(result).toEqual({ status: 'ok' })
    expect(calls.inserts).toHaveLength(1)
    expect(calls.updates).toContainEqual({
      email_status: 'failed',
      email_error: 'provider rejected the message',
    })
    expect(mocks.sendMail).toHaveBeenCalledTimes(2)
  })

  test('still notifies the team when a file upload fails', async () => {
    const { client, calls } = createSupabaseMock({
      count: 0,
      uploadError: { message: 'storage unavailable' },
    })
    mocks.createAdminClient.mockReturnValue(client)
    mocks.validateUploadedFiles.mockResolvedValue({ ok: true, files: [validFile] })

    const result = await processContactSubmission({
      formData: makeForm(),
      ipHash: 'ip-hash',
    })

    expect(result).toEqual({ status: 'ok' })
    expect(calls.inserts).toHaveLength(1)
    expect(calls.fileInserts).toHaveLength(0)
    expect(calls.signed).toHaveLength(0)
    expect(mocks.sendMail).toHaveBeenCalledTimes(2)
    const notification = mocks.sendMail.mock.calls[0][0]
    expect(notification.text).toContain('could not be uploaded')
  })

  test('does not leak database errors to the caller', async () => {
    const { client } = createSupabaseMock({
      count: 0,
      insertError: { code: '23505', message: 'duplicate key value violates unique constraint' },
    })
    mocks.createAdminClient.mockReturnValue(client)

    const result = await processContactSubmission({
      formData: makeForm(),
      ipHash: 'ip-hash',
    })

    expect(result).toEqual({ status: 'error' })
    expect(mocks.sendMail).not.toHaveBeenCalled()
  })
})
