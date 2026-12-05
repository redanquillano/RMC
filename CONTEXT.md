# CONTEXT.md

## Project

**Name:** rukomanagement
**Description:** Production corporate landing page for Roku Management Consulting
**Stack:** nextjs
**Styling:** TAILWIND
**Compatibility profile:** 2026.09
**Year:** 2026

## Goals

- Present Roku Management Consulting's services, certifications, and company story to government contractors.
- Keep every marketing page static and fast: content lives in TypeScript files, not a CMS or database.
- Let visitors request a consultation, submit a resume, discuss a partnership, or request a proposal.
- Deliver each inquiry to the company inbox through email, with the visitor's address in Reply-To.
- Keep the contact form accessible, validated on both client and server, and resilient when email delivery fails.

## Key Decisions

- Next.js App Router with Server Components by default; client components only for browser behavior.
- **No database and no file storage.** The site renders entirely from local content.
- Contact submissions are stateless: validated server-side, then emailed through a provider-agnostic interface (Resend in production, delivering to the client's Microsoft 365/Outlook inbox; a local-only SMTP adapter is available for development).
- Attachments (PDF/DOC/DOCX) are validated by extension, MIME type, magic bytes, count, and a 4 MB combined size cap, then attached directly to the notification email. Nothing is uploaded or persisted.
- Cloudflare Turnstile and a honeypot are the abuse controls. There is no application-level rate limiter; use platform or edge rate limiting if needed.
- Email configuration is validated at startup as a warning. The site still renders, and `POST /api/contact` returns a safe 500 when email is not configured.
- `OUTLOOK_NOTIFY_EMAIL` is the primary notification recipient. `NOTIFY_TO_EMAIL` remains as a deprecated migration fallback until removed.
- No Outlook password, Microsoft Graph, or OAuth is used. The Outlook address is only a recipient, never an unauthenticated sender.

## Out of Scope

- User accounts, authentication, and authorization.
- Database, ORM, migrations, and submission history.
- CMS, admin dashboard, and file storage.
- Microsoft Graph, SharePoint, and Power Automate integration in this phase; delivery stops at the Outlook inbox.
- Payments and recruiting workflows beyond the contact form.

## Notes

- Public variables (`NEXT_PUBLIC_*`) are inlined at build time.
- See `docs/guides/env-variables.md` for the remaining configuration.
- The contact route is the only server-side integration; `/api/health` is a static liveness check.

## Expected Concerns (advisory)

- validation
- env
- dark-mode
