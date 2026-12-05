# API Endpoints

## `GET /api/health`

Returns `200` with:

```json
{ "status": "ok" }
```

No configuration or database is required.

## `POST /api/contact`

Accepts `multipart/form-data` with these fields:

| Field            | Required | Notes                                                                 |
| ---------------- | -------: | --------------------------------------------------------------------- |
| `type`           |      yes | `consultation`, `resume`, `partnership`, or `rfp`.                    |
| `name`           |      yes | 2–120 characters.                                                     |
| `email`          |      yes | Valid address, max 254 characters.                                    |
| `phone`          |       no | Max 40 characters.                                                    |
| `company`        |       no | Max 160 characters.                                                   |
| `position`       |       no | Optional position applied for; max 160 characters. Used for `resume`. |
| `message`        |      yes | 20–5,000 characters.                                                  |
| `website`        |       no | Honeypot; leave empty.                                                |
| `turnstileToken` |       no | Required when Turnstile is configured.                                |
| `files`          |       no | Up to 3 PDF/DOC/DOCX files, 4 MB combined.                            |

Success responses:

```json
{ "ok": true }
```

Error responses use `{ "ok": false, "error": "..." }`. Validation failures also include
`fields` with per-field messages. The visitor never receives provider, SMTP, or
configuration details.

The route sends two emails through the configured provider:

1. Notification to `OUTLOOK_NOTIFY_EMAIL` (or the deprecated `NOTIFY_TO_EMAIL` fallback),
   with the visitor's address in `Reply-To` and the validated files attached directly.
2. Best-effort confirmation to the visitor, with the Outlook inbox in `Reply-To`.

There is no database and nothing is persisted. If the notification cannot be sent, the
request returns `500` so the visitor can retry. If only the confirmation fails, the request
still returns `200` because the team notification was accepted. Attachments are embedded in
the notification email; the response contains no attachment links.
