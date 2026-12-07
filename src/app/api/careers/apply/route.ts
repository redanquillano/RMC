import { processCareersApplication } from '@/features/careers/server/careersService'

// Careers applications are a SEPARATE submission flow from POST /api/contact.
// Multipart form data (one required resume file); server-side validation of all
// fields + approved position + file; Turnstile + honeypot; nothing persisted;
// no Microsoft Graph / SharePoint; safe errors without provider/config leakage.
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
    const result = await processCareersApplication({ formData })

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
      case 'turnstile-failed':
        return json(
          {
            ok: false,
            error: 'We could not complete the security check. Please try again.',
          },
          400
        )
      case 'files-invalid':
        return json({ ok: false, error: result.message, code: 'files-invalid' }, 400)
      case 'no-open-positions':
        return json(
          {
            ok: false,
            error: 'There are currently no open positions. Applications are not being accepted.',
          },
          400
        )
      case 'error':
      default:
        return json(
          {
            ok: false,
            error: "We couldn't submit your application right now. Please try again or contact us.",
          },
          500
        )
    }
  } catch {
    // Never expose provider or configuration details to the applicant.
    console.error('[careers] request failed')
    return json(
      {
        ok: false,
        error: "We couldn't submit your application right now. Please try again or contact us.",
      },
      500
    )
  }
}
