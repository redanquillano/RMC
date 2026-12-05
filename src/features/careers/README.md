# Careers

Static, repository-managed career listings. There is no database, CMS, applicant tracking system, or admin dashboard.

## Job data

`src/features/careers/data/positions.ts` exports `POSITIONS`, the single source of truth. Only objects with `status: 'open'` are rendered. The array is empty until verified, client-approved listings are supplied. **Active listings belong in `POSITIONS`; `EXAMPLE_POSITIONS` in `positions.example.ts` is non-active documentation only.**

Each `JobPosition` requires:

- `id`: unique, stable identifier; do not reuse it.
- `title`: approved job title.
- `category`: approved department/category.
- `status`: `'open'` or `'closed'`.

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
4. Set `status: 'open'`.
5. Add only approved `title`, `category`, and optional metadata.
6. If a real job-description PDF exists, upload it to `public/careers/` and set `descriptionFile`, for example `/careers/software-engineer-ii.pdf`.
7. Commit and deploy the website.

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
  status: 'open',
}
```

Omit optional keys rather than setting empty strings.

For a concrete non-active example, see `src/features/careers/data/positions.example.ts`. It uses `System administrator` and `IT Support`, category `Information System`, `status: 'closed'`, no `descriptionFile`, and is **not imported into `POSITIONS`**. Do not set `status: 'open'` or add a PDF until a real listing and real PDF are approved.

## Edit, close, or remove a position

- **Edit:** update verified fields in `POSITIONS`; keep `id` stable unless intentionally renaming the record.
- **Close:** set `status: 'closed'`. The job remains in source for reuse but is not rendered and its PDF is not offered as an active listing.
- **Remove:** delete the object from `POSITIONS`. If its PDF is no longer referenced, delete the PDF from `public/careers/`.
- Redeploy after committing changes.

## Job-description library (PDFs in `public/RokuManagement_JobDescriptions/`)

`src/features/careers/data/jobDescriptions.ts` (`server-only`) reads real PDFs from
`public/RokuManagement_JobDescriptions/` at build time and renders them inside
the single `<AvailablePositions>` section on `/careers`; available positions and
job descriptions are one section, with no separate `Job Descriptions` section.
**This is a library of reference job descriptions, NOT a list of
confirmed-current openings**; openings remain in `POSITIONS`. Rules:

- Only real `.pdf` files are listed; **non-empty + `%PDF-` validated**; invalid files are omitted.
- **Link uses the actual `readdirSync` filename**, URL-encoded, same-origin (`/RokuManagement_JobDescriptions/<file>.pdf`); no `..`, `?`, `#`; source `&`, spaces, `–`, and misspellings (e.g. `PROGRAMER`, `ACCOUNT MANAGER – 1.pdf`) are preserved, never silently fixed.
- **Title** = `rename-manifest.csv` `JobTitle`, **verified against actual disk name**, fallback filename stem; `rename-manifest` matching is normalized but links use real names. Original `OldName` + source `Url` are carried; `Status` is reported, **not** used to infer openings.
- **No invented fields:** no `status`, `category`, `location`, `employmentType`, `summary`, or `salary`.
- `jobDescriptionsReport` exposes counts + `unmatchedPdfs`, `unmatchedManifestRows`, `discrepancies`, `omittedInvalidPdfs` (nothing auto-fixed); covered by `jobDescriptions.test.ts`.
- PDFs are **not emailed**; applicants use **Apply Now → `/contact?type=resume&position=<title>`** or submit their own resume. This section does not move/copy PDFs; the sibling `rename-manifest.csv`/`manifest.csv` are source provenance, not generated. **Not** part of `POSITIONS`; `POSITIONS`-based `descriptionFile` rules below are unchanged.
- Styling reuses `ScrollReveal` `data-reveal(-group)`, `card-interactive`, `motion-reduce`, `focus-visible`, semantic HTML.

## Job-description PDFs

1. Add the real, approved PDF to `public/careers/` using a descriptive lowercase filename.
2. Set `descriptionFile` to `/careers/<filename>.pdf`.
3. Confirm the file exists before deploying.

Only `/careers/*.pdf` paths are accepted. Missing, empty, invalid, or non-PDF files hide `View Job Description`. Never generate a placeholder PDF or link to a missing file. Job description PDFs are not emailed; applicants attach their own resume through the existing contact form.

## Applications

Applicants use **Apply Now**, which links to `/contact?type=resume&position=<encoded-job-title>`. The existing contact form and `POST /api/contact` are reused. No separate application form, storage, email provider, or SharePoint integration is added. See `docs/guides/env-variables.md` for Outlook/Resend configuration.
