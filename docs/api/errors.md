# Error Code Registry

| Status | Endpoint       | Meaning                                                                             |
| -----: | -------------- | ----------------------------------------------------------------------------------- |
|    200 | `/api/contact` | Submission validated and the notification email was accepted.                       |
|    400 | `/api/contact` | Invalid content type, malformed form data, failed validation, or Turnstile failure. |
|    400 | `/api/contact` | Invalid attachments (type, contents, count, or combined size).                      |
|    500 | `/api/contact` | Email is not configured or the provider rejected the notification.                  |

All error bodies follow `{ "ok": false, "error": string }` and never include provider
messages, credentials, or visitor data. Internal details are logged server-side only.
