# Environment Variables

Copy `.env.example` to `.env.local` for development. Configure the same values in your
hosting provider for production. Values prefixed with `NEXT_PUBLIC_` are bundled into
browser code and must never contain secrets.

## Application

| Variable                               | Visibility | Required | Purpose                                              |
| -------------------------------------- | ---------- | -------: | ---------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                 | public     |       no | Canonical site URL for metadata, sitemap, and email. |
| `NEXT_PUBLIC_SUPABASE_URL`             | public     |      yes | Supabase project URL.                                |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`        | public     |      yes | Public Supabase key; RLS protects data.              |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public     |       no | Legacy alias for the public key.                     |

`NEXT_PUBLIC_SUPABASE_ANON_KEY` takes precedence when both public keys are set.

## Contact backend (server-only)

| Variable                    | Required | Purpose                                                         |
| --------------------------- | -------: | --------------------------------------------------------------- |
| `SUPABASE_SERVICE_ROLE_KEY` |      yes | Bypasses RLS for the contact route. Never expose this value.    |
| `IP_HASH_SALT`              |      yes | Long random salt used to hash visitor IPs for rate limiting.    |
| `EMAIL_PROVIDER`            |      yes | `resend` for production or `smtp` for development/testing.      |
| `EMAIL_FROM`                |      yes | Verified sender, e.g. `RMC Website <notifications@domain.com>`. |
| `NOTIFY_TO_EMAIL`           |      yes | Comma-separated notification recipients.                        |

## Email providers

| Variable             | Required when            | Purpose                                                  |
| -------------------- | ------------------------ | -------------------------------------------------------- |
| `RESEND_API_KEY`     | `EMAIL_PROVIDER=resend`  | Resend API key for production delivery.                  |
| `GMAIL_USER`         | Gmail/authenticated SMTP | Gmail address or verified alias.                         |
| `GMAIL_APP_PASSWORD` | Gmail/authenticated SMTP | Gmail App Password (2FA required).                       |
| `SMTP_HOST`          | `EMAIL_PROVIDER=smtp`    | Defaults to `smtp.gmail.com`.                            |
| `SMTP_PORT`          | `EMAIL_PROVIDER=smtp`    | Defaults to `465`; local catchers often use `2525`.      |
| `SMTP_SECURE`        | `EMAIL_PROVIDER=smtp`    | `true` for implicit TLS; defaults to `true` on port 465. |
| `SMTP_AUTH`          | `EMAIL_PROVIDER=smtp`    | Set `true` to require SMTP auth on a non-Gmail host.     |

`GMAIL_USER` and `GMAIL_APP_PASSWORD` are only required when `SMTP_HOST=smtp.gmail.com`
or `SMTP_AUTH=true`. A local catcher with `SMTP_AUTH=false` needs no credentials.

## Turnstile

| Variable                         | Required | Purpose                                              |
| -------------------------------- | -------: | ---------------------------------------------------- |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` |       no | Browser widget key. Set together with secret.        |
| `TURNSTILE_SECRET_KEY`           |       no | Server verification key. Set together with site key. |

When both keys are absent, Turnstile is skipped. When one is set without the other, the
contact route reports a configuration error.

## Local contact test

1. Set `EMAIL_PROVIDER=smtp`, `SMTP_HOST=127.0.0.1`, `SMTP_PORT=2525`,
   `SMTP_SECURE=false`, and `SMTP_AUTH=false`.
2. Point `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` at local Supabase or a
   test project.
3. Run a local SMTP catcher and `npm run dev`.
4. Submit the form and confirm the notification and auto-confirmation are captured.

See `src/lib/email/README.md` for the production DNS, SPF, DKIM, DMARC, and verification
checklist.
