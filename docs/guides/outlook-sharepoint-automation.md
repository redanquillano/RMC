# Outlook → SharePoint automation (website email format reference)

## Architecture (agreed, unchanged)

```text
WEBSITE → OUTLOOK → SHAREPOINT
```

- The website sends email through the **existing email service (Resend)** to the
  configured Microsoft 365 / Outlook inbox: `OUTLOOK_NOTIFY_EMAIL`
  (comma-separated allowed; deprecated `NOTIFY_TO_EMAIL` fallback only when the primary
  is absent). `From` is always a verified `EMAIL_FROM` domain; the submitter is in
  `Reply-To`.
- **The website does NOT connect to SharePoint.** No Microsoft Graph, no SharePoint API,
  no SharePoint authentication, no file upload to SharePoint, no database/CMS, no Power
  Automate flow inside the website. The Outlook→SharePoint step is configured separately
  in Microsoft 365 by an administrator. **This document does not claim that automation
  is already configured.**
- Nothing is persisted on the website. Resumes are validated in memory and attached to
  the email; they are not written to disk or exposed via URL.

## Two distinct submission types

| Submission Type       | Source                                   | Subject prefix          | Destination list (suggested) |
| --------------------- | ---------------------------------------- | ----------------------- | ---------------------------- |
| `General Inquiry`     | Contact Us form → `POST /api/contact`    | `[GENERAL INQUIRY]`     | **General Inquiries**        |
| `Careers Application` | Careers form → `POST /api/careers/apply` | `[CAREERS APPLICATION]` | **Recruitment Applications** |

### Recommended Outlook routing conditions (Power Automate)

- Subject **contains** `[CAREERS APPLICATION]` → **Recruitment Applications** list.
- Subject **contains** `[GENERAL INQUIRY]` → **General Inquiries** list.
- Keep `Submission Type` as a secondary discriminator; never mix the two flows.
- Spam/honeypot/Turnstile already filtered by the website; applicant confirmation emails
  are sent **to the applicant**, not to the inbox, so they will not hit routing.
- For careers, also save the **resume attachment** into an appropriate SharePoint document
  library and associate it with the applicant's record (e.g. store a link in a
  `ResumeUrl`/`Attachment` column on the Recruitment Applications item). The resume is a
  real email attachment, not a link.

## Exact email formats

### Careers Application

**Subject:** `[CAREERS APPLICATION] - {Position} - {Applicant Name}`

Plain-text body (HTML mirrors the same labels):

```text
Submission Type: Careers Application
Full Name: {Applicant Name}
Email Address: {Applicant Email}
Position Applying For: {Selected Position}
Resume Attachment: {sanitized filename}
Submitted: {timestamp, America/New_York}

The applicant's resume is attached to this email.

Reply directly to this email to reach the applicant.
```

- `Position Applying For` is a canonical, **approved** open-position title from `POSITIONS`.
- One real resume attachment (PDF/DOC/DOCX; ≤ 4 MB; sanitized filename; canonical MIME).
- `Reply-To` = applicant email.

### General Inquiry

**Subject:** `[GENERAL INQUIRY] - {Inquiry Type}`

`Inquiry Type` is one of: `Free consultation`, `Partnership inquiry`, `Request for proposal`.

```text
Submission Type: General Inquiry
Inquiry Type: {Inquiry Type}
Name: {Name}
Email Address: {Email}
Phone: {Phone or Not provided}
Company: {Company or Not provided}
Submitted: {timestamp, America/New_York}

Message:
{Message}

Attached files:
- {filename} ({size})   ← optional, general inquiries only; never recruitment fields
None

Reply directly to this email to reach the visitor.
```

- `Phone` and `Company` only because the form collects them; optional → `Not provided`.
- `Attached files` = optional general attachments; **no recruitment/resume fields ever**.
- `Reply-To` = visitor email.

## Field-label conventions (stable for automation)

- `Submission Type`, `Inquiry Type`, `Name`, `Email Address`, `Phone`, `Company`, `Message`.
- `Submission Type`, `Full Name`, `Email Address`, `Position Applying For`, `Resume Attachment`.
- Labels are identical in text and HTML; values are HTML-escaped; headers are CR/LF-stripped.
- HTML output uses the same ROKU table styling for both flows.

## Security / safety notes

- Both endpoints require multipart form data; all critical fields re-validated server-side;
  recruitment fields are rejected/ignored on Contact; approved-position re-check for Careers;
  resume re-validated (extension + MIME + magic bytes + size + exactly one); honeypot +
  Cloudflare Turnstile; safe error responses (no provider/config/PII leakage); no PII or
  resume contents logged; success returned only after the email provider confirms acceptance;
  best-effort applicant confirmation never undoes the team notification.
