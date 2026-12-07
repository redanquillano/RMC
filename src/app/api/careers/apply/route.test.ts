// @vitest-environment node
import { beforeEach, describe, expect, test, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  processCareersApplication: vi.fn(),
}))

vi.mock('@/features/careers/server/careersService', () => ({
  processCareersApplication: mocks.processCareersApplication,
}))

import { POST } from './route'

function multipartRequest() {
  const form = new FormData()
  form.set('fullName', 'Ada Lovelace')
  form.append(
    'resume',
    new File([Buffer.from('%PDF-1.7')], 'resume.pdf', { type: 'application/pdf' })
  )
  return new Request('http://localhost/api/careers/apply', { method: 'POST', body: form })
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('POST /api/careers/apply', () => {
  test('rejects a non-multipart request', async () => {
    const request = new Request('http://localhost/api/careers/apply', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ fullName: 'Ada' }),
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
    expect(mocks.processCareersApplication).not.toHaveBeenCalled()
  })

  test('returns ok only after service confirms', async () => {
    mocks.processCareersApplication.mockResolvedValue({ status: 'ok' })

    const response = await POST(multipartRequest())

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
  })

  test('returns per-field validation errors', async () => {
    mocks.processCareersApplication.mockResolvedValue({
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

  test('returns a safe message for a failed security check', async () => {
    mocks.processCareersApplication.mockResolvedValue({ status: 'turnstile-failed' })

    const response = await POST(multipartRequest())

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({
      ok: false,
      error: 'We could not complete the security check. Please try again.',
    })
  })

  test('returns a safe file error', async () => {
    mocks.processCareersApplication.mockResolvedValue({
      status: 'files-invalid',
      message: 'Only PDF, DOC, or DOCX files can be uploaded.',
    })

    const response = await POST(multipartRequest())

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({
      ok: false,
      error: 'Only PDF, DOC, or DOCX files can be uploaded.',
      code: 'files-invalid',
    })
  })

  test('returns a safe message when no positions are open', async () => {
    mocks.processCareersApplication.mockResolvedValue({ status: 'no-open-positions' })

    const response = await POST(multipartRequest())

    expect(response.status).toBe(400)
    expect((await response.json()).ok).toBe(false)
  })

  test('returns a generic safe 500 and does not leak provider details', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    mocks.processCareersApplication.mockRejectedValue(new Error('Resend secret-password'))

    const response = await POST(multipartRequest())
    const body = await response.json()

    expect(response.status).toBe(500)
    expect(JSON.stringify(body)).not.toContain('secret-password')
    expect(JSON.stringify(body)).not.toMatch(/resend|smtp|stack/i)
    consoleError.mockRestore()
  })

  test('returns safe 500 when the service reports an error', async () => {
    mocks.processCareersApplication.mockResolvedValue({ status: 'error' })

    const response = await POST(multipartRequest())

    expect(response.status).toBe(500)
    expect((await response.json()).ok).toBe(false)
  })
})
