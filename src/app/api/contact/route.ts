import { processContactSubmission } from '@/features/contact/server/contactService'
import { getClientIp, hashIp } from '@/features/contact/server/ip'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

function json(body: unknown, status = 200, headers?: HeadersInit) {
  return Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      ...headers,
    },
  })
}

export async function POST(request: Request) {
  const contentType = request.headers.get('content-type') ?? ''
  if (!contentType.toLowerCase().includes('multipart/form-data')) {
    return json({ ok: false, error: 'Invalid request.' }, 400)
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return json({ ok: false, error: 'Invalid request.' }, 400)
  }

  try {
    const ipHash = hashIp(getClientIp(request))
    const result = await processContactSubmission({ formData, ipHash })

    switch (result.status) {
      case 'ok':
        return json({ ok: true })
      case 'invalid':
        return json(
          {
            ok: false,
            error: 'Please check the highlighted fields and try again.',
            fields: result.fields,
          },
          400
        )
      case 'rate-limited':
        return json(
          {
            ok: false,
            error:
              'Too many submissions from this connection. Please try again in an hour or call us.',
          },
          429,
          { 'Retry-After': '3600' }
        )
      case 'turnstile-failed':
        return json(
          {
            ok: false,
            error: 'We could not complete the security check. Please try again.',
          },
          400
        )
      case 'files-invalid':
        return json({ ok: false, error: result.message }, 400)
      case 'error':
      default:
        return json(
          {
            ok: false,
            error: 'We could not send your message right now. Please try again or call us.',
          },
          500
        )
    }
  } catch {
    // Never expose provider, database, or configuration details to the visitor.
    console.error('[contact] request failed')
    return json(
      {
        ok: false,
        error: 'We could not send your message right now. Please try again or call us.',
      },
      500
    )
  }
}
