import 'server-only'
import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

export type JobPosition = {
  id: string
  title: string
  category: string
  location?: string
  employmentType?: string
  summary?: string
  descriptionFile?: string
  status: 'open' | 'closed'
}

/**
 * Single source of truth for job listings. Keep this array empty until a client
 * supplies verified, approved openings. No job information should be inferred
 * from marketing copy or the existing contact form.
 *
 * ACTIVE listings belong HERE in `POSITIONS`, not in
 * `positions.example.ts` (`EXAMPLE_POSITIONS` is non-active documentation only).
 */
export const POSITIONS: JobPosition[] = [
  // HOW TO ADD A JOB:
  // 1. Add a new object to POSITIONS.
  // 2. Give it a unique, stable `id` (not reused by another position).
  // 3. Add the approved `title`, `category`, and `status: 'open'`.
  // 4. Add `location`, `employmentType`, or `summary` only when verified.
  // 5. Add an approved PDF to public/careers/ if available, then set
  //    `descriptionFile` to '/careers/<descriptive-file-name>.pdf'.
  // 6. Commit and deploy the website.
  //
  // EDIT AN EXISTING JOB: update only the verified fields; keep `id` stable.
  // CLOSE A JOB: set `status` to 'closed'; it will disappear from the site.
  // REMOVE AN EXPIRED JOB: remove its object from POSITIONS. If its PDF is no
  // longer needed, delete the file from public/careers/ as well.
  // ATTACH A PDF JOB DESCRIPTION: upload the real PDF to public/careers/ and
  // set `descriptionFile`; never reference a missing file or create a placeholder.
]

const PUBLIC_CAREERS_DIRECTORY = join(process.cwd(), 'public', 'careers')

function safeJobDescriptionPath(descriptionFile: string): string | null {
  if (!descriptionFile.startsWith('/careers/') || !descriptionFile.endsWith('.pdf')) return null
  if (
    descriptionFile.includes('..') ||
    descriptionFile.includes('?') ||
    descriptionFile.includes('#')
  ) {
    return null
  }

  return join(PUBLIC_CAREERS_DIRECTORY, descriptionFile.slice('/careers/'.length))
}

export function isValidJobDescriptionPdf(filePath: string): boolean {
  try {
    const stats = statSync(filePath)
    if (!stats.isFile() || stats.size === 0) return false

    // A real PDF starts with a PDF header; an empty file named .pdf is not a job description.
    return readFileSync(filePath).subarray(0, 1024).toString('latin1').includes('%PDF-')
  } catch {
    return false
  }
}

function hasExistingJobDescription(descriptionFile: string | undefined): boolean {
  if (!descriptionFile) return false
  const filePath = safeJobDescriptionPath(descriptionFile)
  return filePath !== null && isValidJobDescriptionPdf(filePath)
}

/** Open positions only; missing, empty, or invalid job-description PDFs are not linked. */
export function getOpenPositions(): JobPosition[] {
  return POSITIONS.filter((position) => position.status === 'open').map((position) => {
    if (hasExistingJobDescription(position.descriptionFile)) return position

    const positionWithoutDescription = { ...position }
    delete positionWithoutDescription.descriptionFile
    return positionWithoutDescription
  })
}

export function findOpenPositionByTitle(title: string): JobPosition | undefined {
  const normalizedTitle = title.trim().toLowerCase()
  if (!normalizedTitle) return undefined

  return POSITIONS.find(
    (position) =>
      position.status === 'open' && position.title.trim().toLowerCase() === normalizedTitle
  )
}

export function sanitizePositionQuery(value: string): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 160)
}
