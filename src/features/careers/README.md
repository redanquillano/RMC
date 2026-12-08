# Careers

Static, repository-managed career listings. There is no database, CMS, applicant tracking system, or admin dashboard.

## Job data

`src/features/careers/data/positions.ts` exports `POSITIONS` for structured catalog listings. Application-form positions are derived 1:1 from the displayed job-description PDF cards via `getApplicationPositions()` in `jobDescriptions.ts` (stable `id` = slug, canonical `title`); there is no open/closed status gate. **Active structured listings belong in `POSITIONS`; `EXAMPLE_POSITIONS` in `positions.example.ts` is non-active documentation only.**

Each `JobPosition` requires:

- `id`: unique, stable identifier; do not reuse it.
- `title`: approved job title.
- `category`: approved department/category.

Optional fields, only when verified:

- `location`
- `employmentType`
- `summary`
- `descriptionFile`

Do not invent openings, qualifications, salaries, locations, employment arrangements, or company benefits. Do not copy a live listing without confirming it is still available.

## Add a new job

1. Edit `src/features/careers/data/positions.ts`.
2. Add an object to `POSITIONS`.
3. Give it a unique `id`.
4. Add only approved `title`, `category`, and optional metadata.
5. If a real job-description PDF exists, upload it to `public/careers/` and set `descriptionFile`, for example `/careers/software-engineer-ii.pdf`.
6. Commit and deploy the website.

Example shape, not an active listing:

```ts
{
  id: 'software-engineer-ii',
  title: 'Software Engineer II',
  category: 'Information Technology',
  location: 'Verified location',
  employmentType: 'Verified employment type',
  summary: 'Verified approved summary.',
  descriptionFile: '/careers/software-engineer-ii.pdf',
}
```

Omit optional keys rather than setting empty strings.

For a concrete non-active example, see `src/features/careers/data/positions.example.ts`. It uses `System administrator` and `IT Support`, category `Information System`, no `descriptionFile`, and is **not imported into `POSITIONS`**. Do not add a PDF until a real listing and real PDF are approved.

## Edit or remove a position

- **Edit:** update verified fields in `POSITIONS`; keep `id` stable unless intentionally renaming the record.
- **Remove:** delete the object from `POSITIONS`. If its PDF is no longer referenced, delete the PDF from `public/careers/`.
- Redeploy after committing changes.

## Job-description library (PDFs in `public/RokuManagement_JobDescriptions/`)

`src/features/careers/data/jobDescriptions.ts` (`server-only`) reads real PDFs from
`public/RokuManagement_JobDescriptions/` at build time and renders them inside
the single `<AvailablePositions>` section on `/careers`; available positions and
job descriptions are one section, with no separate `Job Descriptions` section.
The displayed PDF cards are also the application positions: `getApplicationPositions()` derives
`{ id: slug, title }` 1:1 from `JOB_DESCRIPTIONS` for the form autocomplete, Apply Now preselection,
and server-side validation. Rules:

- Only real `.pdf` files are listed; **non-empty + `%PDF-` validated**; invalid files are omitted.
- **Link uses the actual `readdirSync` filename**, URL-encoded, same-origin (`/RokuManagement_JobDescriptions/<file>.pdf`); no `..`, `?`, `#`; source `&`, spaces, `–`, and misspellings (e.g. `PROGRAMER`, `ACCOUNT MANAGER – 1.pdf`) are preserved, never silently fixed.
- **Title** = `rename-manifest.csv` `JobTitle`, **verified against actual disk name**, fallback filename stem; `rename-manifest` matching is normalized but links use real names. Original `OldName` + source `Url` are carried; `Status` is reported, **not** used to infer openings.
- **No invented fields:** no `status`, `category`, `location`, `employmentType`, `summary`, or `salary`.
- `jobDescriptionsReport` exposes counts + `unmatchedPdfs`, `unmatchedManifestRows`, `discrepancies`, `omittedInvalidPdfs` (nothing auto-fixed); covered by `jobDescriptions.test.ts`.
- PDFs are **not emailed**; each card's **Apply Now → `/careers?positionId=<slug>#apply`** preselects that card's canonical title in the application form (validated against the shared derived list; server-side validation still applies). This section does not move/copy PDFs; the sibling `rename-manifest.csv`/`manifest.csv` are source provenance, not generated. `POSITIONS`-based `descriptionFile` rules below are unchanged.
- Careers content does not use scroll-reveal entrance hooks; it is visible immediately. Styling reuses `card-interactive`, `motion-reduce`, `focus-visible`, semantic HTML.

## Job-description PDFs

1. Add the real, approved PDF to `public/careers/` using a descriptive lowercase filename.
2. Set `descriptionFile` to `/careers/<filename>.pdf`.
3. Confirm the file exists before deploying.

Only `/careers/*.pdf` paths are accepted. Missing, empty, invalid, or non-PDF files hide `View Job Description`. Never generate a placeholder PDF or link to a missing file. Job description PDFs are not emailed; applicants attach their own resume through the dedicated Careers application form.

## Applications

Recruitment is **separate from the Contact Us form**. The Contact Us page handles general inquiries only; job applications use a **dedicated Careers application form** (`JobApplicationForm`, section `#apply` on `/careers`).

- **Apply Now** on a displayed PDF card → `/careers?positionId=<slug>#apply`, preselecting that card's canonical title (sanitized + validated against the shared derived list + re-validated server-side; user can change it).
- Form fields: **Full Name** (required), **Email Address** (required, valid), **Position Applying For** (required searchable autocomplete; every displayed PDF-card position as a suggestion; typing alone never sets a valid value — only selecting a suggestion submits its canonical title), **Resume Upload** (required; PDF only; ≤ 4 MB; client + server validation incl. PDF magic bytes; replace/remove; filename shown). Plus Cloudflare Turnstile + honeypot. Loading/success/failure + inline validation; double-submit blocked; success shown only after the email service confirms.
- **Application positions source of truth** is `JOB_DESCRIPTIONS` via `getApplicationPositions()`, shared by the displayed cards, autocomplete, preselection, and server validation, with no availability gate.
- Submission posts multipart to **`POST /api/careers/apply`** → `processCareersApplication`, which re-validates everything server-side, attaches the actual resume, and sends a careers-specific email via the **existing Resend `sendMail`** to `OUTLOOK_NOTIFY_EMAIL`. No storage, no Microsoft Graph, no direct SharePoint; **Website → Outlook → (external Power Automate) → SharePoint**.
- Email: subject `[CAREERS APPLICATION] - {Position} - {Applicant Name}`; body labels `Submission Type: Careers Application`, `Full Name`, `Email Address`, `Position Applying For`. See `docs/guides/outlook-sharepoint-automation.md` and `docs/guides/env-variables.md`.
