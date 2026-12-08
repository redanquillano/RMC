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
- Let visitors request a consultation, discuss a partnership, or request a proposal (general inquiries, Contact Us).
- Let visitors apply for positions through a **separate, dedicated Careers application form** (not the Contact Us form); application positions are derived 1:1 from the job-description PDF cards displayed on the Careers page (`JOB_DESCRIPTIONS` via `getApplicationPositions()`), shared by the listings, form autocomplete, Apply Now preselection, and server-side validation. `POSITIONS` holds structured catalog listings.
- Deliver each inquiry to the company inbox through email, with the visitor's address in Reply-To.
- Keep forms accessible, validated on both client and server, and resilient when email delivery fails.

## Key Decisions

- Next.js App Router with Server Components by default; client components only for browser behavior.
- **No database and no file storage.** The site renders entirely from local content.
- Contact submissions are stateless: validated server-side, then emailed through a provider-agnostic interface (Resend in production, delivering to the client's Microsoft 365/Outlook inbox; a local-only SMTP adapter is available for development).
- **Two distinct submission flows share one mail transport:** general inquiries (`POST /api/contact`, `contactFormSchema`, `[GENERAL INQUIRY] - {Inquiry Type}`) and careers applications (`POST /api/careers/apply`, `careersApplicationSchema`, `[CAREERS APPLICATION] - {Position} - {Applicant Name}`). Neither accepts the other's fields; recruitment is removed from Contact Us.
- **Architecture: WEBSITE → OUTLOOK → SHAREPOINT.** The site sends email to `OUTLOOK_NOTIFY_EMAIL`; Power Automate (Microsoft 365) routes Outlook → SharePoint separately. The website never connects to SharePoint, uses no Microsoft Graph/OAuth, and persists nothing.
- Attachments (PDF/DOC/DOCX) are validated by extension, MIME type, magic bytes, count, and size cap, then attached directly to the notification email. Nothing is uploaded or persisted. General inquiries: optional, 3 files, 4 MB combined. Careers: required resume (PDF only), exactly one file, 4 MB.
- Cloudflare Turnstile and a honeypot are the abuse controls. There is no application-level rate limiter; use platform or edge rate limiting if needed.
- Email configuration is validated at startup as a warning. The site still renders, and `POST /api/contact` / `POST /api/careers/apply` return a safe error when email is not configured.
- `OUTLOOK_NOTIFY_EMAIL` is the primary notification recipient. `NOTIFY_TO_EMAIL` remains as a deprecated migration fallback until removed.
- No Outlook password, Microsoft Graph, or OAuth is used. The Outlook address is only a recipient, never an unauthenticated sender.

## Out of Scope

- User accounts, authentication, and authorization.
- Database, ORM, migrations, and submission history.
- CMS, admin dashboard, and file storage.
- Microsoft Graph, SharePoint, and Power Automate integration in this website; delivery stops at the Outlook inbox. The agreed Outlook→SharePoint routing is configured separately in Microsoft 365.
- Payments.

## Notes

- Public variables (`NEXT_PUBLIC_*`) are inlined at build time.
- See `docs/guides/env-variables.md` for the remaining configuration.
- The only server-side integrations are `POST /api/contact`, `POST /api/careers/apply`, and a static `/api/health` liveness check.

## Expected Concerns (advisory)

- validation
- env
- dark-mode
