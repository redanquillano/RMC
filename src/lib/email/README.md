# Email deliverability

The contact form sends two messages through a small provider-agnostic interface:

1. **Notification** to `NOTIFY_TO_EMAIL` with the visitor's address in **Reply-To**.
2. **Auto-confirmation** to the visitor, with the same `From` address and our team in Reply-To.

`From` is always `EMAIL_FROM` (our verified domain). The visitor is never placed in `From`.
All user content is escaped in the HTML version, every header is stripped of CR/LF, and
files are never attached. The notification includes 7-day signed links to the private
Supabase bucket instead.

## Providers

| `EMAIL_PROVIDER` | Use                      | Requirements                                                                            |
| ---------------- | ------------------------ | --------------------------------------------------------------------------------------- |
| `resend`         | Production               | Verified sending domain, `RESEND_API_KEY`, `EMAIL_FROM`, `NOTIFY_TO_EMAIL`              |
| `smtp`           | Development/testing only | Gmail account with 2FA + App Password, `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `EMAIL_FROM` |

Gmail SMTP is not a production deliverability strategy for a custom domain. Use Resend in
production so SPF, DKIM, and DMARC align with `rokumanagement.com`.

## DNS records for Resend

Always copy the exact values from **Resend → Domains → your domain → Records**. Resend
generates values per account, region, and domain. The shapes below are the common setup;
newer domains may use CNAME records instead of the MX + TXT pair.

### 1. SPF

Publish SPF on the **Return-Path subdomain** (`send` by default), not on the root domain:

```
Type: TXT
Host: send.rokumanagement.com
Value: v=spf1 include:amazonses.com ~all
```

Resend sends through Amazon SES. If the dashboard gives you CNAME records on `send` and
`rsend`, publish those instead and leave them **DNS only** (not proxied) in Cloudflare.

If the root domain already has an SPF record for another provider, do not create a second
root SPF record. Resend's SPF belongs on the `send` subdomain. Only one SPF record may exist
at any hostname.

### 2. DKIM

```
Type: TXT
Host: resend._domainkey.rokumanagement.com
Value: p=<the exact public key from Resend>
```

Copy the key exactly. Extra quotes, whitespace, or a truncated value will fail verification.
Some new Resend domains use DKIM CNAMEs instead; use whatever the dashboard shows.

### 3. Return-Path / bounce MX

Classic setup:

```
Type: MX
Host: send.rokumanagement.com
Priority: 10
Value: feedback-smtp.<region>.amazonses.com
```

Use the region shown in Resend. If the dashboard gives CNAMEs, use those instead.

### 4. DMARC

Start in monitor mode and tighten after reports are clean:

```
Type: TXT
Host: _dmarc.rokumanagement.com
Value: v=DMARC1; p=none; rua=mailto:dmarc@rokumanagement.com
```

Replace the report address with a mailbox the client actually monitors. Once SPF and DKIM
pass consistently, move to `p=quarantine`, then `p=reject`. Keep exactly one `_dmarc` record.

## Verification checklist

- [ ] Resend domain status is **Verified** (not Pending or Failed).
- [ ] Send a real submission through the site; the notification reaches the Gmail inbox.
- [ ] Open the message in Gmail → **Show original** and confirm `SPF: PASS`, `DKIM: PASS`,
      and `DMARC: PASS`.
- [ ] Check the auto-confirmation in a second mailbox; confirm Reply-To points at our team.
- [ ] Run the raw message through [mail-tester.com](https://www.mail-tester.com/); target 9–10/10.
- [ ] Confirm the notification is multipart/alternative with a plain-text part and a simple
      HTML part (no images, no shorteners, no attachments).
- [ ] Click each signed file link; confirm it downloads and expires after 7 days.
- [ ] Submit the form from Gmail, Outlook, and a mobile client; check the spam folder.
- [ ] Confirm `EMAIL_FROM` matches the verified domain exactly. A mismatch causes a 403 or
      hurts alignment.
- [ ] Warm up a new domain gradually. Do not blast a large list from a new sending domain.

## Local SMTP testing

For a local SMTP catcher, set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE=false`, and
`SMTP_AUTH=false`. No Gmail credentials are required when `SMTP_AUTH=false` and the host is
not `smtp.gmail.com`. Gmail SMTP still requires `GMAIL_USER` and `GMAIL_APP_PASSWORD`.

Gmail SMTP requires 2-Step Verification and an App Password:
<https://myaccount.google.com/apppasswords>. Use `smtp.gmail.com`, port `465`, secure TLS.
The Gmail account's address (or a verified alias) must be the `From` address.

## Production notes

- Never put the visitor's address in `From`; this is the most common cause of DMARC failure
  and spam placement.
- Keep subjects short and free of user-supplied newlines. The mailer sanitizes all headers.
- Do not attach uploads. Signed links keep messages small and avoid attachment filtering.
- Keep one clear `Reply-To`. Replies should go to the visitor for notifications and to the
  team for auto-confirmations.
- Monitor `submissions.email_status` and `email_error` for failed sends. A saved submission
  is never rolled back because email failed.
- Configure SPF, DKIM, and DMARC before switching `EMAIL_PROVIDER` from `smtp` to `resend`.
