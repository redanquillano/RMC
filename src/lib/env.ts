const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const OUTLOOK_NOTIFY_EMAIL = 'OUTLOOK_NOTIFY_EMAIL'
const LEGACY_NOTIFY_TO_EMAIL = 'NOTIFY_TO_EMAIL'

function isPresent(value: string | undefined): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

export type EmailProvider = 'resend' | 'smtp'

export function getEmailProvider(): EmailProvider {
  const provider = process.env.EMAIL_PROVIDER?.trim().toLowerCase()
  if (provider === 'resend' || provider === 'smtp') return provider
  throw new Error(
    'EMAIL_PROVIDER must be set to "resend" (production) or "smtp" (local testing only).'
  )
}

function extractAddress(value: string): string {
  const match = value.match(/<([^>]+)>/)
  return (match?.[1] ?? value).trim()
}

export function getEmailFrom(): string {
  const from = process.env.EMAIL_FROM?.trim()
  if (!isPresent(from) || !emailPattern.test(extractAddress(from))) {
    throw new Error(
      'EMAIL_FROM must be a verified sender address, e.g. "RMC Website <notifications@rokumanagement.com>".'
    )
  }
  return from
}

function parseRecipients(raw: string, variable: string): string[] {
  const recipients = raw
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)

  const invalid = recipients.filter((value) => !emailPattern.test(value))
  if (recipients.length === 0 || invalid.length > 0) {
    throw new Error(`${variable} contains an invalid email address.`)
  }

  return recipients
}

/**
 * Notification recipient resolution.
 *
 * OUTLOOK_NOTIFY_EMAIL is the primary Microsoft 365/Outlook recipient.
 * NOTIFY_TO_EMAIL is a deprecated migration fallback, used only when the
 * primary variable is absent. If both are set, OUTLOOK_NOTIFY_EMAIL wins.
 */
export function getOutlookNotifyRecipients(): string[] {
  const primary = process.env.OUTLOOK_NOTIFY_EMAIL
  if (isPresent(primary)) return parseRecipients(primary, OUTLOOK_NOTIFY_EMAIL)

  const legacy = process.env.NOTIFY_TO_EMAIL
  if (isPresent(legacy)) return parseRecipients(legacy, LEGACY_NOTIFY_TO_EMAIL)

  throw new Error(
    `${OUTLOOK_NOTIFY_EMAIL} must contain one or more comma-separated recipient addresses.`
  )
}

/**
 * Non-fatal configuration warnings, logged once at startup.
 */
export function getContactEnvWarnings(): string[] {
  if (isPresent(process.env.OUTLOOK_NOTIFY_EMAIL)) return []
  if (isPresent(process.env.NOTIFY_TO_EMAIL)) {
    return [
      `${LEGACY_NOTIFY_TO_EMAIL} is deprecated and scheduled for removal; set ${OUTLOOK_NOTIFY_EMAIL} instead.`,
    ]
  }
  return []
}

function parseSmtpPort(value: string | undefined): number | null {
  if (!isPresent(value)) return 2525
  const port = Number(value.trim())
  return Number.isInteger(port) && port > 0 && port <= 65535 ? port : null
}

/**
 * Non-fatal contact configuration check used at startup. The marketing site
 * must render even when email is not configured; the contact route reports a
 * safe error until the missing values are supplied.
 */
export function getContactEnvErrors(): string[] {
  const errors: string[] = []

  if (!isPresent(process.env.EMAIL_PROVIDER)) {
    errors.push('EMAIL_PROVIDER')
  }
  if (!isPresent(process.env.EMAIL_FROM)) {
    errors.push('EMAIL_FROM')
  } else {
    try {
      getEmailFrom()
    } catch {
      errors.push('EMAIL_FROM must be a valid sender address')
    }
  }

  if (!isPresent(process.env.OUTLOOK_NOTIFY_EMAIL) && !isPresent(process.env.NOTIFY_TO_EMAIL)) {
    errors.push(OUTLOOK_NOTIFY_EMAIL)
  } else {
    try {
      getOutlookNotifyRecipients()
    } catch {
      errors.push(
        isPresent(process.env.OUTLOOK_NOTIFY_EMAIL)
          ? `${OUTLOOK_NOTIFY_EMAIL} contains an invalid email address`
          : `${LEGACY_NOTIFY_TO_EMAIL} contains an invalid email address`
      )
    }
  }

  const provider = process.env.EMAIL_PROVIDER?.trim().toLowerCase()
  if (provider === 'resend' && !isPresent(process.env.RESEND_API_KEY)) {
    errors.push('RESEND_API_KEY (required for EMAIL_PROVIDER=resend)')
  }
  if (provider === 'smtp') {
    if (!isPresent(process.env.SMTP_HOST)) {
      errors.push('SMTP_HOST (required for EMAIL_PROVIDER=smtp)')
    }

    const port = parseSmtpPort(process.env.SMTP_PORT)
    if (port === null) {
      errors.push('SMTP_PORT must be a port number between 1 and 65535')
    }

    const rawSecure = process.env.SMTP_SECURE?.trim().toLowerCase()
    if (rawSecure && rawSecure !== 'true' && rawSecure !== 'false') {
      errors.push('SMTP_SECURE must be "true" or "false"')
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

  return errors
}
