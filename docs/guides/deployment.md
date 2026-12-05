# Deployment Guide

The site is a standard Next.js application with no database, migrations, or object
storage. Deploy the Node.js server (or a platform that runs Next.js) with the environment
variables described in `docs/guides/env-variables.md`.

## Build and run

```bash
npm ci
npm run build
npm start
```

`next.config.ts` sets `output: 'standalone'` for container or self-hosted deployments.
Use Node.js 24.20.0 locally and in CI.

## Environment

- Set `NEXT_PUBLIC_SITE_URL` and, if used, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` **before the
  build**; public values are inlined into the client bundle.
- Set `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM`, `OUTLOOK_NOTIFY_EMAIL`, and
  `TURNSTILE_SECRET_KEY` in the runtime environment.
- `NOTIFY_TO_EMAIL` is a deprecated migration fallback. Remove it once
  `OUTLOOK_NOTIFY_EMAIL` is configured.
- Missing email configuration does not stop the site from rendering. It logs a warning
  and makes `POST /api/contact` return a safe 500 until it is fixed.

## Contact email

Production delivery is:

```text
Website -> Resend -> Microsoft 365 / Outlook inbox
```

- `EMAIL_FROM` must be an address on a domain verified in Resend, for example
  `Ruko Management <notifications@rokumanagement.com>`.
- `OUTLOOK_NOTIFY_EMAIL` is the client's Microsoft 365/Outlook inbox. It is only a
  recipient; the site does not request or store an Outlook password and does not use
  Microsoft Graph or OAuth.
- The visitor's address is set as `Reply-To` on the notification, so the client can reply
  directly from Outlook.
- The visitor receives a best-effort automatic confirmation, with the Outlook inbox in
  `Reply-To`.
- Complete Resend domain verification (SPF, DKIM, DMARC) before release. See
  `src/lib/email/README.md` for the record shapes and checklist.

Do not set `EMAIL_FROM` to the client's Outlook mailbox. Resend must send from a domain it
has authenticated.

## Attachments

The route accepts multipart form data with up to 3 PDF/DOC/DOCX attachments and a **4 MB
combined file size**. Files are attached directly to the notification email; they are not
uploaded to Supabase, SharePoint, or any other storage. Keep the platform request-body
limit above roughly 4.5 MB; serverless platforms that cap requests at 4.5 MB work with the
default cap.

## Persistence and failure behavior

There is no database and no inquiry persistence. If the notification email fails, the
request returns a safe 500 and the visitor can retry. Because nothing was saved, there is
no record to delete or reconcile. If only the visitor's confirmation fails, the request
still succeeds.

## Abuse protection

- Enable Cloudflare Turnstile in production by setting both keys.
- Use the hosting platform or CDN for IP/edge rate limiting; the application does not keep
  per-IP state or a rate-limit table.

## Removed functionality

The earlier Supabase implementation is not deployed with this version. Supabase submission
persistence, database-backed rate limiting, email-status tracking, and signed attachment
links are intentionally absent. Do not configure or expect a database in this phase.

## Future SharePoint integration

The Outlook-to-SharePoint leg is a future Power Automate flow inside the client's mailbox.
It is not part of this deployment. No Microsoft Graph permissions or OAuth consent are
required for this phase.

## Verification

- `GET /api/health` returns `{ "status": "ok" }`.
- Submit the contact form and confirm the notification, Reply-To, attachments, and
  auto-confirmation.
- Temporarily break the Resend key in a preview environment and confirm the form shows the
  safe error state without exposing provider details.
- Confirm server logs contain no message contents, attachments, credentials, or visitor
  data.
- Confirm documentation and UI copy do not claim that inquiries are persistently stored.
