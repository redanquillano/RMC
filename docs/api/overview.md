# API Overview

The application exposes two route handlers:

- `GET /api/health` — liveness check.
- `POST /api/contact` — validates and emails a contact inquiry.

There is no authentication or database. The contact route is the only endpoint with
side effects (sending email). See `docs/api/endpoints.md` for request contracts and
`docs/api/errors.md` for the status codes returned to the browser.
