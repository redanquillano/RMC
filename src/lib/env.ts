const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isPresent(value: string | undefined): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

export type EmailProvider = 'resend' | 'smtp'

export function getEmailProvider(): EmailProvider {
  const provider = process.env.EMAIL_PROVIDER?.trim().toLowerCase()
  if (provider === 'resend' || provider === 'smtp') return provider
  throw new Error(
    'EMAIL_PROVIDER must be set to "resend" (production) or "smtp" (development/testing).'
  )
}

export function getEmailFrom(): string {
  const from = process.env.EMAIL_FROM?.trim()
  if (!isPresent(from) || !from.includes('@')) {
    throw new Error(
      'EMAIL_FROM must be a verified sender address, e.g. "RMC Website <notifications@rokumanagement.com>".'
    )
  }
  return from
}

export function getNotifyRecipients(): string[] {
  const raw = process.env.NOTIFY_TO_EMAIL
  if (!isPresent(raw)) {
    throw new Error('NOTIFY_TO_EMAIL must contain one or more comma-separated recipient addresses.')
  }

  const recipients = raw
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)

  const invalid = recipients.filter((value) => !emailPattern.test(value))
  if (recipients.length === 0 || invalid.length > 0) {
    throw new Error('NOTIFY_TO_EMAIL contains an invalid email address.')
  }

  return recipients
}

export function getSupabaseAdminEnv(): { url: string; serviceRoleKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!isPresent(url) || !isPresent(serviceRoleKey)) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.')
  }
  return { url, serviceRoleKey }
}

export function getIpHashSalt(): string {
  const salt = process.env.IP_HASH_SALT?.trim()
  if (!isPresent(salt)) {
    throw new Error('IP_HASH_SALT must be set to a long random string.')
  }
  return salt
}

export function assertContactEnv(): void {
  const errors: string[] = []

  if (!isPresent(process.env.NEXT_PUBLIC_SUPABASE_URL)) {
    errors.push('NEXT_PUBLIC_SUPABASE_URL')
  }
  if (!isPresent(process.env.SUPABASE_SERVICE_ROLE_KEY)) {
    errors.push('SUPABASE_SERVICE_ROLE_KEY')
  }
  if (!isPresent(process.env.EMAIL_PROVIDER)) {
    errors.push('EMAIL_PROVIDER')
  }
  if (!isPresent(process.env.EMAIL_FROM)) {
    errors.push('EMAIL_FROM')
  }
  if (!isPresent(process.env.NOTIFY_TO_EMAIL)) {
    errors.push('NOTIFY_TO_EMAIL')
  }
  if (!isPresent(process.env.IP_HASH_SALT)) {
    errors.push('IP_HASH_SALT')
  }

  const provider = process.env.EMAIL_PROVIDER?.trim().toLowerCase()
  if (provider === 'resend' && !isPresent(process.env.RESEND_API_KEY)) {
    errors.push('RESEND_API_KEY (required for EMAIL_PROVIDER=resend)')
  }
  if (provider === 'smtp') {
    const host = process.env.SMTP_HOST?.trim().toLowerCase() || 'smtp.gmail.com'
    const requiresAuth =
      host === 'smtp.gmail.com' || process.env.SMTP_AUTH?.trim().toLowerCase() === 'true'
    if (requiresAuth) {
      if (!isPresent(process.env.GMAIL_USER)) {
        errors.push('GMAIL_USER (required for authenticated SMTP)')
      }
      if (!isPresent(process.env.GMAIL_APP_PASSWORD)) {
        errors.push('GMAIL_APP_PASSWORD (required for authenticated SMTP)')
      }
    }
  }
  if (provider && provider !== 'resend' && provider !== 'smtp') {
    errors.push('EMAIL_PROVIDER must be "resend" or "smtp"')
  }

  const turnstileSiteKey = isPresent(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)
  const turnstileSecret = isPresent(process.env.TURNSTILE_SECRET_KEY)
  if (turnstileSiteKey !== turnstileSecret) {
    errors.push('NEXT_PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY must be set together')
  }

  if (errors.length > 0) {
    throw new Error(
      `Contact form configuration is incomplete. Missing or invalid: ${errors.join(
        ', '
      )}. See .env.example.`
    )
  }
}
