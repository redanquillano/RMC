# Local Setup Guide

## Prerequisites

- Node.js 24.20.0
- npm

No database, Docker, or external CLI is required.

## Install and start

```bash
cp .env.example .env.local
npm install
npm run dev
```

The marketing site renders without email configuration. To exercise the contact form
locally, either:

**Use Resend with a test recipient:**

```dotenv
EMAIL_PROVIDER=resend
RESEND_API_KEY=re_test_your_key
EMAIL_FROM="Ruko Management <notifications@your-verified-domain.com>"
OUTLOOK_NOTIFY_EMAIL=your-personal-outlook@example.com
```

**Or use a local SMTP catcher:**

```dotenv
EMAIL_PROVIDER=smtp
SMTP_HOST=127.0.0.1
SMTP_PORT=2525
SMTP_SECURE=false
EMAIL_FROM="Ruko Management <notifications@example.com>"
OUTLOOK_NOTIFY_EMAIL=outlook-inbox@example.com
```

Run Mailpit, MailHog, or another local catcher on port 2525 before starting the dev
server. The local SMTP adapter does not use authentication, so no email account password is
needed.

When configuration is incomplete, the server logs a warning at startup and
`POST /api/contact` returns a safe 500. The old `NOTIFY_TO_EMAIL` variable still works as a
deprecated fallback, but use `OUTLOOK_NOTIFY_EMAIL` for new setups.

See `docs/guides/env-variables.md` for the full variable list and
`src/lib/email/README.md` for Resend domain setup and deliverability notes.

## Validate

```bash
npm run lint
npm run typecheck
npm run test --if-present
npm run build
```

Commit the generated `package-lock.json`; CI uses `npm ci`.
