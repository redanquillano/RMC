# Environment Variables

Copy `.env.example` to `.env.local` for development. Configure the same values in your
hosting provider for production. Values prefixed with `NEXT_PUBLIC_` are bundled into
browser code and must never contain secrets. `NEXT_PUBLIC_*` values are inlined at build
time, so set them before `npm run build`.

There is no database. The contact form and the separate Careers application form are the
only integrations that need configuration. Both are emailed; nothing is persistently stored.
No new environment variables are required for Careers; it shares the same email + Turnstile
configuration. **No Microsoft Graph, SharePoint, or Power Automate configuration exists in
this website** (WEBSITE → OUTLOOK → SHAREPOINT; routing is set up in Microsoft 365).

## Public

| Variable                         | Required | Purpose                                               |
| -------------------------------- | -------: | ----------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`           |       no | Canonical site URL for metadata, sitemap, and emails. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` |       no | Browser widget key. Set together with the secret key. |

When both Turnstile keys are absent, the widget and server check are skipped. Set both in
production.

## Contact email (server-only)

The production flow is:

```text
Website -> Resend (verified EMAIL_FROM domain) -> Microsoft 365 / Outlook inbox
```

The Outlook inbox is configured with `OUTLOOK_NOTIFY_EMAIL`. It is only a recipient; the
site never asks for or stores an Outlook password and does not use Microsoft Graph or
OAuth.

| Variable               | Required                          | Purpose                                                            |
| ---------------------- | --------------------------------- | ------------------------------------------------------------------ |
| `EMAIL_PROVIDER`       | yes                               | `resend` in production. `smtp` is for local testing only.          |
| `RESEND_API_KEY`       | yes for `resend`                  | Resend API key. Never commit it.                                   |
| `EMAIL_FROM`           | yes                               | Verified sender on the domain verified in Resend.                  |
| `OUTLOOK_NOTIFY_EMAIL` | yes unless using the legacy value | Microsoft 365/Outlook inbox that receives inquiries.               |
| `NOTIFY_TO_EMAIL`      | deprecated                        | Temporary fallback. `OUTLOOK_NOTIFY_EMAIL` wins when both are set. |
| `SMTP_HOST`            | only for local smtp               | Local catcher host, normally `127.0.0.1`.                          |
| `SMTP_PORT`            | no                                | Local catcher port. Defaults to `2525`.                            |
| `SMTP_SECURE`          | no                                | `true` or `false`. Defaults to `false`.                            |

Example production configuration:

```dotenv
EMAIL_PROVIDER=resend
RESEND_API_KEY=re_your_resend_api_key
EMAIL_FROM="Ruko Management <notifications@rokumanagement.com>"
OUTLOOK_NOTIFY_EMAIL=inquiries@client-domain.com
```

### Recipient priority and deprecation

`OUTLOOK_NOTIFY_EMAIL` is the primary notification recipient. The old
`NOTIFY_TO_EMAIL` value is accepted temporarily as a migration fallback:

1. `OUTLOOK_NOTIFY_EMAIL` set: used. `NOTIFY_TO_EMAIL` is ignored.
2. Only `NOTIFY_TO_EMAIL` set: used, and the server logs a deprecation warning at startup.
3. Neither set: startup logs a configuration error; `POST /api/contact` returns a safe 500.
4. Both set: `OUTLOOK_NOTIFY_EMAIL` wins, with no deprecation warning.

Remove `NOTIFY_TO_EMAIL` from the deployment environment once the new value is in place.

### From address and Reply-To

`EMAIL_FROM` is always the sender. It must be an address on a domain verified in Resend,
for example `Ruko Management <notifications@rokumanagement.com>`. Never use the client's
Outlook mailbox as `EMAIL_FROM`; Resend must send from a domain it has authenticated with
SPF and DKIM.

The visitor's email is used only as `Reply-To` on the notification, so replies from the
Outlook inbox go to the visitor. The visitor's automatic confirmation uses the Outlook
inbox as `Reply-To`, so replies go to the client.

### Resend domain setup

1. Add the sending domain in Resend and publish the exact SPF, DKIM, and DMARC records it
   shows. Keep DNS-only records unproxied in Cloudflare.
2. Wait for Resend to report the domain as **Verified**.
3. Create an API key with sending permission and store it in the host's secret manager.
4. Set `EMAIL_FROM` on the verified domain and `OUTLOOK_NOTIFY_EMAIL` to the client inbox.

See `src/lib/email/README.md` for the DNS record shapes, deliverability notes, and the
verification checklist.

## Turnstile

| Variable               | Required | Purpose                                              |
| ---------------------- | -------: | ---------------------------------------------------- |
| `TURNSTILE_SECRET_KEY` |       no | Server verification key. Set together with site key. |

Turnstile and the honeypot are the current abuse controls. There is no application-level
rate limiter; use the hosting platform or CDN for IP/edge rate limiting.

## Attachments

Attachments are validated (PDF/DOC/DOCX, magic bytes, sanitized filenames) and limited to a
**4 MB combined size** because they travel in the API request body and in the email. They
are attached directly to the notification email; they are not uploaded to Supabase,
SharePoint, or any other storage; no temp files; no public URLs; no filename/URL-string
substitution; nothing is silently dropped.

- General inquiries (`/api/contact`): optional, max 3 files, 4 MB combined. Limits in
  `src/features/contact/constants.ts`.
- Careers applications (`/api/careers/apply`): **required resume, exactly one file, 4 MB**
  (`MAX_TOTAL_FILE_SIZE`); reuses the same shared validation.

Keep the hosting request-body limit at or above roughly 4.5 MB, or lower
`MAX_TOTAL_FILE_SIZE` in `src/features/contact/constants.ts`. Resend's **40 MB per-email
limit applies after Base64 encoding**; the application cap is well below it.

## Removed functionality

The previous Supabase-based implementation is not part of the current architecture. The
following are intentionally absent:

- Supabase submission persistence.
- Database-backed per-IP rate limiting.
- Email delivery status tracking (`email_status`).
- Supabase Storage uploads and signed attachment links.

There is no saved inquiry to delete or undo if email delivery fails. The visitor receives
a safe error and retries.

## Local contact testing

To test real Resend delivery to a personal test Outlook address, set a non-production
Resend key, a verified `EMAIL_FROM`, and `OUTLOOK_NOTIFY_EMAIL`:

```dotenv
EMAIL_PROVIDER=resend
RESEND_API_KEY=re_test_your_key
EMAIL_FROM="Ruko Management <notifications@your-verified-domain.com>"
OUTLOOK_NOTIFY_EMAIL=your-personal-outlook@example.com
```

Restart `npm run dev`, submit the form, and confirm the notification, Reply-To behavior,
confirmation, and attachments. Do not use production credentials or send production email
from a development machine.

To test without external delivery, use a local SMTP catcher:

```dotenv
EMAIL_PROVIDER=smtp
SMTP_HOST=127.0.0.1
SMTP_PORT=2525
SMTP_SECURE=false
EMAIL_FROM="Ruko Management <notifications@example.com>"
OUTLOOK_NOTIFY_EMAIL=outlook-inbox@example.com
```

Run a catcher such as Mailpit or MailHog on port 2525, then run `npm run dev`. No SMTP
credentials are required or read. The `smtp` provider is for local testing only.

See `src/lib/email/README.md` for the full setup, DNS records, attachment behavior, and
verification checklist.
