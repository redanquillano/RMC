// @vitest-environment node
import { beforeEach, describe, expect, test, vi } from 'vitest'
import {
  getContactEnvErrors,
  getContactEnvWarnings,
  getEmailFrom,
  getEmailProvider,
  getOutlookNotifyRecipients,
} from './env'

const KEYS = [
  'EMAIL_PROVIDER',
  'EMAIL_FROM',
  'OUTLOOK_NOTIFY_EMAIL',
  'NOTIFY_TO_EMAIL',
  'RESEND_API_KEY',
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_SECURE',
  'NEXT_PUBLIC_TURNSTILE_SITE_KEY',
  'TURNSTILE_SECRET_KEY',
] as const

beforeEach(() => {
  vi.unstubAllEnvs()
  for (const key of KEYS) vi.stubEnv(key, '')
})

function setResendEnv() {
  vi.stubEnv('EMAIL_PROVIDER', 'resend')
  vi.stubEnv('EMAIL_FROM', 'RMC Website <notifications@example.com>')
  vi.stubEnv('OUTLOOK_NOTIFY_EMAIL', 'outlook-inbox@example.com')
  vi.stubEnv('RESEND_API_KEY', 're_test_key')
}

function setLocalSmtpEnv() {
  vi.stubEnv('EMAIL_PROVIDER', 'smtp')
  vi.stubEnv('EMAIL_FROM', 'RMC Website <notifications@example.com>')
  vi.stubEnv('OUTLOOK_NOTIFY_EMAIL', 'outlook-inbox@example.com')
  vi.stubEnv('SMTP_HOST', '127.0.0.1')
  vi.stubEnv('SMTP_PORT', '2525')
  vi.stubEnv('SMTP_SECURE', 'false')
}

describe('getContactEnvErrors', () => {
  test('returns no errors for a complete Resend configuration', () => {
    setResendEnv()
    expect(getContactEnvErrors()).toEqual([])
  })

  test('returns no errors for a complete local SMTP configuration', () => {
    setLocalSmtpEnv()
    expect(getContactEnvErrors()).toEqual([])
  })

  test('reports missing required values', () => {
    const errors = getContactEnvErrors()
    expect(errors).toContain('EMAIL_PROVIDER')
    expect(errors).toContain('EMAIL_FROM')
    expect(errors).toContain('OUTLOOK_NOTIFY_EMAIL')
  })

  test('requires the Resend API key for the Resend provider', () => {
    setResendEnv()
    vi.stubEnv('RESEND_API_KEY', '')
    expect(getContactEnvErrors()).toContain('RESEND_API_KEY (required for EMAIL_PROVIDER=resend)')
  })

  test('requires SMTP_HOST for the local SMTP provider', () => {
    setLocalSmtpEnv()
    vi.stubEnv('SMTP_HOST', '')
    expect(getContactEnvErrors()).toContain('SMTP_HOST (required for EMAIL_PROVIDER=smtp)')
  })

  test('rejects invalid SMTP port and secure values', () => {
    setLocalSmtpEnv()
    vi.stubEnv('SMTP_PORT', 'not-a-port')
    expect(getContactEnvErrors()).toContain('SMTP_PORT must be a port number between 1 and 65535')

    setLocalSmtpEnv()
    vi.stubEnv('SMTP_SECURE', 'yes')
    expect(getContactEnvErrors()).toContain('SMTP_SECURE must be "true" or "false"')
  })

  test('rejects an invalid EMAIL_FROM address', () => {
    setResendEnv()
    vi.stubEnv('EMAIL_FROM', 'not-an-address')
    expect(getContactEnvErrors()).toContain('EMAIL_FROM must be a valid sender address')
  })

  test('rejects an invalid Outlook recipient', () => {
    setResendEnv()
    vi.stubEnv('OUTLOOK_NOTIFY_EMAIL', 'not-an-address')
    expect(getContactEnvErrors()).toContain(
      'OUTLOOK_NOTIFY_EMAIL contains an invalid email address'
    )
  })

  test('accepts the legacy recipient as a fallback without an error', () => {
    setResendEnv()
    vi.stubEnv('OUTLOOK_NOTIFY_EMAIL', '')
    vi.stubEnv('NOTIFY_TO_EMAIL', 'legacy-outlook@example.com')
    expect(getContactEnvErrors()).toEqual([])
    expect(getContactEnvWarnings()).toEqual([
      'NOTIFY_TO_EMAIL is deprecated and scheduled for removal; set OUTLOOK_NOTIFY_EMAIL instead.',
    ])
  })

  test('accepts both variables and gives OUTLOOK_NOTIFY_EMAIL priority', () => {
    setResendEnv()
    vi.stubEnv('NOTIFY_TO_EMAIL', 'legacy-outlook@example.com')
    expect(getContactEnvErrors()).toEqual([])
    expect(getContactEnvWarnings()).toEqual([])
    expect(getOutlookNotifyRecipients()).toEqual(['outlook-inbox@example.com'])
  })

  test('rejects an invalid legacy recipient', () => {
    setResendEnv()
    vi.stubEnv('OUTLOOK_NOTIFY_EMAIL', '')
    vi.stubEnv('NOTIFY_TO_EMAIL', 'not-an-address')
    expect(getContactEnvErrors()).toContain('NOTIFY_TO_EMAIL contains an invalid email address')
  })

  test('reports a Turnstile key pair mismatch', () => {
    setResendEnv()
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'site-key')
    expect(getContactEnvErrors()).toContain(
      'NEXT_PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY must be set together'
    )
  })
})

describe('getContactEnvWarnings', () => {
  test('does not warn when OUTLOOK_NOTIFY_EMAIL is set', () => {
    setResendEnv()
    expect(getContactEnvWarnings()).toEqual([])
  })

  test('warns when only the legacy NOTIFY_TO_EMAIL is set', () => {
    setResendEnv()
    vi.stubEnv('OUTLOOK_NOTIFY_EMAIL', '')
    vi.stubEnv('NOTIFY_TO_EMAIL', 'legacy-outlook@example.com')
    expect(getContactEnvWarnings()).toEqual([
      'NOTIFY_TO_EMAIL is deprecated and scheduled for removal; set OUTLOOK_NOTIFY_EMAIL instead.',
    ])
  })

  test('does not warn when both variables are set', () => {
    setResendEnv()
    vi.stubEnv('NOTIFY_TO_EMAIL', 'legacy-outlook@example.com')
    expect(getContactEnvWarnings()).toEqual([])
  })

  test('does not warn when neither variable is set', () => {
    expect(getContactEnvWarnings()).toEqual([])
  })
})

describe('getEmailProvider', () => {
  test('accepts resend and smtp', () => {
    vi.stubEnv('EMAIL_PROVIDER', 'resend')
    expect(getEmailProvider()).toBe('resend')
    vi.stubEnv('EMAIL_PROVIDER', ' SMTP ')
    expect(getEmailProvider()).toBe('smtp')
  })

  test('rejects an unknown provider', () => {
    vi.stubEnv('EMAIL_PROVIDER', 'postmark')
    expect(() => getEmailProvider()).toThrow(/EMAIL_PROVIDER/)
  })
})

describe('getEmailFrom', () => {
  test('accepts a bare address and a display-name address', () => {
    vi.stubEnv('EMAIL_FROM', 'notifications@example.com')
    expect(getEmailFrom()).toBe('notifications@example.com')
    vi.stubEnv('EMAIL_FROM', 'RMC Website <notifications@example.com>')
    expect(getEmailFrom()).toBe('RMC Website <notifications@example.com>')
  })

  test('requires a valid address', () => {
    expect(() => getEmailFrom()).toThrow(/EMAIL_FROM/)
    vi.stubEnv('EMAIL_FROM', 'not-an-address')
    expect(() => getEmailFrom()).toThrow(/EMAIL_FROM/)
  })
})

describe('getOutlookNotifyRecipients', () => {
  test('uses OUTLOOK_NOTIFY_EMAIL when only the new variable is set', () => {
    vi.stubEnv('OUTLOOK_NOTIFY_EMAIL', 'outlook-inbox@example.com')
    expect(getOutlookNotifyRecipients()).toEqual(['outlook-inbox@example.com'])
  })

  test('uses the legacy NOTIFY_TO_EMAIL when only the legacy variable is set', () => {
    vi.stubEnv('NOTIFY_TO_EMAIL', 'legacy-outlook@example.com')
    expect(getOutlookNotifyRecipients()).toEqual(['legacy-outlook@example.com'])
  })

  test('prefers OUTLOOK_NOTIFY_EMAIL when both variables are set', () => {
    vi.stubEnv('OUTLOOK_NOTIFY_EMAIL', 'outlook-inbox@example.com')
    vi.stubEnv('NOTIFY_TO_EMAIL', 'legacy-outlook@example.com')
    expect(getOutlookNotifyRecipients()).toEqual(['outlook-inbox@example.com'])
  })

  test('does not fall back when OUTLOOK_NOTIFY_EMAIL is present but invalid', () => {
    vi.stubEnv('OUTLOOK_NOTIFY_EMAIL', 'not-an-address')
    vi.stubEnv('NOTIFY_TO_EMAIL', 'legacy-outlook@example.com')
    expect(() => getOutlookNotifyRecipients()).toThrow(/OUTLOOK_NOTIFY_EMAIL/)
  })

  test('splits and trims comma-separated addresses', () => {
    vi.stubEnv('OUTLOOK_NOTIFY_EMAIL', 'outlook-inbox@example.com, owner@example.com')
    expect(getOutlookNotifyRecipients()).toEqual(['outlook-inbox@example.com', 'owner@example.com'])
  })

  test('throws when neither variable is set', () => {
    expect(() => getOutlookNotifyRecipients()).toThrow(/OUTLOOK_NOTIFY_EMAIL/)
  })

  test('rejects a malformed address', () => {
    vi.stubEnv('OUTLOOK_NOTIFY_EMAIL', 'outlook-inbox@example.com, nope')
    expect(() => getOutlookNotifyRecipients()).toThrow(/OUTLOOK_NOTIFY_EMAIL/)
  })
})
