# Architecture Overview

## Runtime shape

- Frontend: Next.js App Router (Server Components by default)
- Data: none — all marketing content is static TypeScript in `src/lib` and
  `src/features/marketing`; there is no database, ORM, migration, or object storage
- Contact backend: `POST /api/contact` → Resend → Microsoft 365/Outlook inbox
- Platform: web
- Architecture profile: medium
- Authentication: none

## Contact flow

1. `ContactForm` submits `multipart/form-data` to `/api/contact`.
2. The route validates the content type and delegates to `contactService`.
3. `contactService` applies Zod validation, the honeypot check, Turnstile verification, and
   file validation.
4. A notification email goes to `OUTLOOK_NOTIFY_EMAIL` (or the deprecated
   `NOTIFY_TO_EMAIL` fallback) with the visitor in `Reply-To`; validated PDF/DOC/DOCX files
   are attached directly to the email.
5. A best-effort confirmation email goes to the visitor with the Outlook inbox in
   `Reply-To`.
6. Nothing is persisted. If the notification fails, the visitor receives a safe 500 and can
   retry. If only the confirmation fails, the request still succeeds.

`From` is always `EMAIL_FROM`, a sender on a domain verified in Resend. The Outlook
address is only a recipient; it is never used as the sender, and no Outlook password,
Microsoft Graph, or OAuth is involved.

## Removed in the stateless phase

The previous Supabase implementation is not part of the current architecture. The
following capabilities are intentionally absent:

- Supabase submission persistence.
- Supabase Storage uploads and signed attachment links.
- Database-backed per-IP rate limiting.
- Email delivery status tracking (`email_status`).

Attachments are embedded in the notification email instead of being uploaded and linked.
The current abuse controls are Cloudflare Turnstile, the honeypot field, file validation,
and platform or edge rate limiting. No inquiry is saved, so a failed email cannot delete or
undo a saved record; the visitor retries from the form.

The future Outlook → Power Automate → SharePoint leg is out of scope for this phase. It
does not require website code, Microsoft Graph permissions, or OAuth consent.

## Boundaries

- Browser code never sees `RESEND_API_KEY`, SMTP settings, or `TURNSTILE_SECRET_KEY`.
- Server-only modules import `server-only`.
- `NEXT_PUBLIC_*` values are public and inlined at build time.
- No database, ORM, migrations, object storage, or submission history exists.
- The visitor is never placed in `From`; their address is used only as `Reply-To`.

## Verification boundary

The project is healthy when lint, typecheck, unit tests, and `next build` pass.
Documentation explains those executable patterns; it does not override working code and
tests.
