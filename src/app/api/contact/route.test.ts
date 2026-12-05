// @vitest-environment node
import { beforeEach, describe, expect, test, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  processContactSubmission: vi.fn(),
}))

vi.mock('@/features/contact/server/contactService', () => ({
  processContactSubmission: mocks.processContactSubmission,
}))

import { POST } from './route'

function multipartRequest() {
  const form = new FormData()
  form.set('name', 'Ada Lovelace')
  return new Request('http://localhost/api/contact', { method: 'POST', body: form })
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('POST /api/contact', () => {
  test('rejects a non-multipart request', async () => {
    const request = new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Ada' }),
    })

    const response = await POST(request)

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ ok: false, error: 'Invalid request.' })
  })

  test('rejects malformed form data', async () => {
    const request = {
      headers: new Headers({ 'content-type': 'multipart/form-data; boundary=broken' }),
      formData: async () => {
        throw new Error('malformed body')
      },
    } as unknown as Request

    const response = await POST(request)

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ ok: false, error: 'Invalid request.' })
    expect(mocks.processContactSubmission).not.toHaveBeenCalled()
  })

  test('returns per-field validation errors', async () => {
    mocks.processContactSubmission.mockResolvedValue({
      status: 'invalid',
      fields: { email: 'Enter a valid email address.' },
    })

    const response = await POST(multipartRequest())

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({
      ok: false,
      error: 'Please check the highlighted fields and try again.',
      fields: { email: 'Enter a valid email address.' },
    })
  })

  test('returns a safe message for a failed Turnstile check', async () => {
    mocks.processContactSubmission.mockResolvedValue({ status: 'turnstile-failed' })

    const response = await POST(multipartRequest())

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({
      ok: false,
      error: 'We could not complete the security check. Please try again.',
    })
  })

  test('returns the file validation message', async () => {
    mocks.processContactSubmission.mockResolvedValue({
      status: 'files-invalid',
      message: 'Attachments must total 4 MB or less.',
    })

    const response = await POST(multipartRequest())

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({
      ok: false,
      error: 'Attachments must total 4 MB or less.',
    })
  })

  test('returns a generic 500 when the mail transport fails', async () => {
    mocks.processContactSubmission.mockResolvedValue({ status: 'error' })

    const response = await POST(multipartRequest())
    const body = await response.json()

    expect(response.status).toBe(500)
    expect(body).toEqual({
      ok: false,
      error: 'We could not send your message right now. Please try again or call us.',
    })
    expect(JSON.stringify(body)).not.toMatch(/resend|smtp|password|stack/i)
  })

  test('does not leak an unexpected error to the visitor', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    mocks.processContactSubmission.mockRejectedValue(
      new Error('Resend rejected the email: secret-password')
    )

    const response = await POST(multipartRequest())
    const body = await response.json()

    expect(response.status).toBe(500)
    expect(JSON.stringify(body)).not.toContain('secret-password')
    expect(consoleError).toHaveBeenCalledWith('[contact] request failed')

    consoleError.mockRestore()
  })

  test('returns ok when the notification was accepted', async () => {
    mocks.processContactSubmission.mockResolvedValue({ status: 'ok' })

    const response = await POST(multipartRequest())

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
  })
})
