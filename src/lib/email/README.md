# Email setup and deliverability

Two **separate** submission flows share one small provider-agnostic interface; nothing is mixed:

**General inquiries** (`/contact`, `POST /api/contact`):

1. **Notification** to `OUTLOOK_NOTIFY_EMAIL`, subject `[GENERAL INQUIRY] - {Inquiry Type}`,
   visitor address in **Reply-To**; optional validated PDF/DOC/DOCX attachments (no recruitment fields).
2. **Best-effort confirmation** to the visitor, Outlook inbox in **Reply-To**.

**Careers applications** (`/careers`, `POST /api/careers/apply`):

1. **Notification** to `OUTLOOK_NOTIFY_EMAIL`, subject `[CAREERS APPLICATION] - {Position} - {Applicant Name}`,
   applicant address in **Reply-To**, **required resume attached** as a real file (validated; never a filename/URL).
2. **Best-effort confirmation** to the applicant, Outlook inbox in **Reply-To**.

See `docs/guides/outlook-sharepoint-automation.md` for exact body labels + Outlook→SharePoint routing.

`From` is always `EMAIL_FROM`; the visitor is never placed in `From`. All user content is
escaped in the HTML version, every header is stripped of CR/LF, and attachments are capped
at 4 MB combined. Nothing is stored on the server.

## Current architecture

```text
Contact Us form            Careers application form
        |                          |
        +------------+-------------+
                     v
     Resend  (verified EMAIL_FROM domain)
        |
        v
Microsoft 365 / Outlook inbox  (OUTLOOK_NOTIFY_EMAIL)
        |
        v
Future: Power Automate -> SharePoint  (not implemented in this website; routing on subject prefix)
```

This phase stops at delivery to the Outlook inbox. There is **no database, no file
storage, no Supabase, no Microsoft Graph, and no OAuth**. The client's Outlook password is
never requested, stored, or used. The Outlook address is only a notification recipient.

### Removed in the stateless phase

The previous Supabase-based implementation was removed before this phase. The following
capabilities are intentionally absent:

- Supabase submission persistence.
- Database-backed per-IP rate limiting.
- `email_status` / delivery-status tracking.
- Supabase Storage uploads and signed attachment links.

The current safeguards are Cloudflare Turnstile, the honeypot field, file validation, and
platform or edge rate limiting. Because nothing is persisted, a failed notification cannot
delete or undo a saved inquiry; the visitor must retry from the form.

## Required environment

| Variable               | Required                          | Purpose                                                        |
| ---------------------- | --------------------------------- | -------------------------------------------------------------- |
| `EMAIL_PROVIDER`       | yes                               | `resend` in production. `smtp` is for local testing only.      |
| `RESEND_API_KEY`       | yes for `EMAIL_PROVIDER=resend`   | Resend API key. Never commit it.                               |
| `EMAIL_FROM`           | yes                               | Verified sender on a domain verified in Resend.                |
| `OUTLOOK_NOTIFY_EMAIL` | yes unless using the legacy value | Microsoft 365/Outlook inbox that receives inquiries.           |
| `NOTIFY_TO_EMAIL`      | deprecated                        | Temporary fallback; `OUTLOOK_NOTIFY_EMAIL` wins when both set. |
| `SMTP_HOST`            | only for local `smtp`             | Local catcher host, normally `127.0.0.1`.                      |
| `SMTP_PORT`            | no                                | Local catcher port; defaults to `2525`.                        |
| `SMTP_SECURE`          | no                                | `true` or `false`; defaults to `false`.                        |

`OUTLOOK_NOTIFY_EMAIL` is the primary recipient. If it is missing, the application
temporarily falls back to `NOTIFY_TO_EMAIL` and logs a deprecation warning at startup. If
both are configured, `OUTLOOK_NOTIFY_EMAIL` takes priority. Remove `NOTIFY_TO_EMAIL` from
deployment environments as soon as the new value is in place.

### From and Reply-To rules

- `EMAIL_FROM` must be an address on a domain verified in Resend, for example
  `Ruko Management <notifications@rokumanagement.com>`.
- Never set `EMAIL_FROM` to the client's Outlook mailbox. Resend must send from a domain it
  has authenticated with SPF and DKIM.
- The visitor's email is used only as `Reply-To` on the notification. Replies go to the
  visitor.
- The Outlook inbox is used as `Reply-To` on the visitor's confirmation. Replies go to the
  client, not to an unattended sender.

## Resend setup

1. Create a Resend account and add the sending domain (for example,
   `rokumanagement.com`).
2. Publish the DNS records shown in **Resend → Domains → your domain → Records**. Copy the
   exact values Resend generates; they differ by account and region.
3. Wait until Resend reports the domain as **Verified**.
4. Create an API key with sending permission and store it in the host's secret manager.
5. Configure `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM`, and
   `OUTLOOK_NOTIFY_EMAIL`.
6. Submit a test inquiry and confirm delivery to the Outlook inbox.

No Outlook SMTP credentials, app password, Graph permission, or OAuth consent is needed.

### DNS records for Resend

Always copy the exact values from the Resend dashboard. The shapes below are the common
setup; newer domains may use CNAME records instead of the MX + TXT pair.

#### 1. SPF

Publish SPF on the **Return-Path subdomain** (`send` by default), not on the root domain:

```text
Type: TXT
Host: send.rokumanagement.com
Value: v=spf1 include:amazonses.com ~all
```

Resend sends through Amazon SES. If the dashboard gives you CNAME records on `send` and
`rsend`, publish those instead and leave them **DNS only** (not proxied) in Cloudflare.

If the root domain already has an SPF record for another provider, do not create a second
root SPF record. Resend's SPF belongs on the `send` subdomain. Only one SPF record may
exist at any hostname.

#### 2. DKIM

```text
Type: TXT
Host: resend._domainkey.rokumanagement.com
Value: p=<the exact public key from Resend>
```

Copy the key exactly. Extra quotes, whitespace, or a truncated value will fail
verification. Some new Resend domains use DKIM CNAMEs instead; use whatever the dashboard
shows.

#### 3. Return-Path / bounce MX

Classic setup:

```text
Type: MX
Host: send.rokumanagement.com
Priority: 10
Value: feedback-smtp.<region>.amazonses.com
```

Use the region shown in Resend. If the dashboard gives CNAMEs, use those instead.

#### 4. DMARC

Start in monitor mode and tighten after reports are clean:

```text
Type: TXT
Host: _dmarc.rokumanagement.com
Value: v=DMARC1; p=none; rua=mailto:dmarc@rokumanagement.com
```

Replace the report address with a mailbox the client monitors. Once SPF and DKIM pass
consistently, move to `p=quarantine`, then `p=reject`. Keep exactly one `_dmarc` record.

## Attachments

General inquiries (optional):

- Up to 3 files, PDF/DOC/DOCX only, 10 MB per file and **4 MB combined**.

Careers applications (required resume):

- **Exactly one** PDF/DOC/DOCX resume, **4 MB** cap; no filename-string/URL substitution;
  filename sanitized; magic bytes verified. Notification fails (nothing silently dropped) if
  it cannot be attached.
- Shared limits `MAX_FILES` / `MAX_FILE_SIZE` / `MAX_TOTAL_FILE_SIZE`.

Common:

- Files are attached directly to the notification email. They are not uploaded to
  Supabase, SharePoint, or any other storage; no temp files; no public URLs; nothing persisted.
- The visitor's confirmation does not include attachments.
- Resend's attachment limit is **40 MB per email after Base64 encoding**; Node SDK accepts a
  Buffer and converts. The application cap (4 MB) is much lower to stay within common
  serverless request-body limits (~4.5 MB inbound) and Base64 expansion.
- If the notification fails, no file is stored. The visitor sees a safe error and can retry.

## Delivery behavior and failure handling

- If the notification cannot be sent, `POST /api/contact` returns a safe `500` and the
  visitor can retry. Nothing is persisted, so there is no saved inquiry to reconcile.
- If only the visitor's confirmation fails, the request still succeeds because the team
  notification was already accepted.
- Missing or invalid configuration is logged as a warning at startup. The marketing site
  still renders, but contact submissions return a safe error until the configuration is
  fixed.
- No email delivery status is stored. Server logs record notification/confirmation
  failures without message contents, attachments, credentials, or visitor data.
- There is no application-level rate limiter. Turnstile and the honeypot are the current
  controls; use hosting-platform or CDN rate limiting as the backstop.

## Local testing

### Option A: Resend test recipient

Use a non-production Resend key and a personal/test Outlook address:

```dotenv
EMAIL_PROVIDER=resend
RESEND_API_KEY=re_test_...
EMAIL_FROM="Ruko Management <notifications@your-verified-domain.com>"
OUTLOOK_NOTIFY_EMAIL=your-personal-outlook@example.com
```

Submit the form from `npm run dev`, then verify:

1. The notification arrives at the Outlook address.
2. **Reply** in Outlook goes to the visitor, not to the sender.
3. The visitor receives the automatic confirmation.
4. The confirmation's Reply-To is the Outlook address.
5. Attached PDF/DOC/DOCX files open correctly.
6. A deliberately broken API key produces the safe error state, not a success state.

Do not use production credentials or send production email from a development machine.

### Option B: Local SMTP catcher

To test the full form and email-template flow without external delivery:

```dotenv
EMAIL_PROVIDER=smtp
SMTP_HOST=127.0.0.1
SMTP_PORT=2525
SMTP_SECURE=false
EMAIL_FROM="Ruko Management <notifications@example.com>"
OUTLOOK_NOTIFY_EMAIL=outlook-inbox@example.com
```

Run a local catcher such as Mailpit or MailHog on port 2525, then run `npm run dev`. No
SMTP credentials are required or read. This adapter is for local testing only; production
must use Resend.

## Verification checklist

- [ ] Resend domain status is **Verified** and SPF, DKIM, and DMARC pass.
- [ ] `EMAIL_PROVIDER=resend` and `RESEND_API_KEY` are set in the deployment environment.
- [ ] `EMAIL_FROM` is a verified-domain sender, not the Outlook mailbox.
- [ ] `OUTLOOK_NOTIFY_EMAIL` is the client's Microsoft 365/Outlook inbox.
- [ ] `NOTIFY_TO_EMAIL` is removed, or a startup deprecation warning confirms the fallback.
- [ ] A real submission reaches the Outlook inbox.
- [ ] The visitor's address appears in **Reply-To**, and a reply reaches the visitor.
- [ ] The visitor receives the auto-confirmation, with the Outlook inbox in Reply-To.
- [ ] Attached PDF/DOC/DOCX files open and are within the 4 MB combined cap.
- [ ] Missing or wrong credentials produce the safe error state, not a success state.
- [ ] Server logs contain no message contents, attachments, credentials, or visitor data.
- [ ] No documentation claims that inquiries are persistently stored.

## Future: Outlook to SharePoint

The next phase can add a Power Automate flow inside the Outlook mailbox:

1. Trigger when a new email arrives in `OUTLOOK_NOTIFY_EMAIL`.
2. Filter by subject prefix: `[CAREERS APPLICATION]` → Recruitment; `[GENERAL INQUIRY]` → General Inquiries.
3. Save attachments to the appropriate SharePoint document library.
4. Optionally create or update a SharePoint list item for the inquiry.

That work is intentionally not implemented here. It requires no Microsoft Graph or OAuth
changes to this website. See `docs/guides/outlook-sharepoint-automation.md` for exact
formats + routing. If the client later wants SharePoint links inside the email, that
is a separate storage-and-linking design; the current email embeds the attachments.

## Production notes

- Never put the visitor's address in `From`; this is the most common cause of DMARC failure
  and spam placement.
- Keep subjects short and free of user-supplied newlines. The mailer sanitizes all headers.
- Attachments are validated by extension, MIME type, magic bytes, count, and combined size.
- Keep one clear `Reply-To`. Replies go to the visitor for notifications and to the Outlook
  inbox for auto-confirmations.
- There is no database record to reconcile. Monitor server logs for
  `[contact] notification email failed` / `[careers] notification email failed`;
  the visitor receives a safe error and can retry.
- The form blocks double-clicks while a request is in flight, and a Turnstile token is
  single-use. There is no server-side dedupe store; platform/edge rate limiting is the
  backstop.
- Resend is appropriate for low-to-moderate inquiry volume. Check the current Resend plan
  limits before relying on it for high volume.
