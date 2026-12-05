export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  if (process.env.NEXT_PHASE === 'phase-production-build') return

  const { getContactEnvErrors, getContactEnvWarnings } = await import('./lib/env')
  const warnings = getContactEnvWarnings()
  if (warnings.length > 0) {
    console.warn(`[env] ${warnings.join(' ')}`)
  }

  const errors = getContactEnvErrors()
  if (errors.length > 0) {
    console.warn(
      `[env] Contact form is not fully configured. Missing or invalid: ${errors.join(
        ', '
      )}. The site will render, but contact submissions will fail until this is fixed. See .env.example.`
    )
  }
}
