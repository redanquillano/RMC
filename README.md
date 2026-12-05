# rukomanagement

> Corporate landing page for Roku Management Consulting

A production Next.js marketing site for a government-contracting staffing and consulting
firm. All content is defined locally in TypeScript; there is **no database, CMS, or file
storage**.

## Routes

- `/` — hero, certifications, services, why RMC, CTA, contact
- `/about`
- `/services` and `/services/[slug]`
- `/careers`
- `/contact`
- `/privacy`

## Contact form

The contact form validates in the browser and again on the server (Zod), checks a
honeypot, optionally verifies Cloudflare Turnstile, and validates PDF/DOC/DOCX attachments
(up to 3 files, 4 MB combined). It emails the company through a provider-agnostic
interface:

- **Resend** (production) delivering to the client's Microsoft 365/Outlook inbox
- **Local SMTP catcher** for development only

The visitor's address is the notification's `Reply-To`, so the client can reply directly
from Outlook. A best-effort confirmation email goes to the visitor with the Outlook inbox
in `Reply-To`. Attachments are embedded in the notification email. Nothing is persisted; if
the notification cannot be sent, the form shows a safe retryable error.

No Outlook password, Microsoft Graph, or OAuth is used. The Outlook address is only a
recipient and is never used as the sender.

## Start

```bash
cp .env.example .env.local
npm install
npm run dev
```

The marketing pages render without email configuration. To submit the form locally,
configure Resend (`EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM`, and
`OUTLOOK_NOTIFY_EMAIL`) or use a local SMTP catcher; see
[`docs/guides/env-variables.md`](docs/guides/env-variables.md).

## Validate

```bash
npm run lint
npm run typecheck
npm run test --if-present
npm run build
```

End-to-end tests: `npm run test:e2e` (Playwright).

Commit the generated lockfile before enabling CI; CI uses `npm ci`.

## Architecture

- Next.js App Router, Server Components by default.
- Static marketing content in `src/lib/services.ts` and `src/features/marketing/content.ts`.
- Contact endpoint at `src/app/api/contact/route.ts`; orchestration in
  `src/features/contact/server/contactService.ts`; provider adapters in `src/lib/email/`.
- Health check at `/api/health`.

See [`docs/architecture/overview.md`](docs/architecture/overview.md) and
[`src/lib/email/README.md`](src/lib/email/README.md).
