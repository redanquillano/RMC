import 'server-only'
import { closeSync, openSync, readdirSync, readFileSync, readSync, statSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Job-description library sourced from real PDFs in
 * `public/RokuManagement_JobDescriptions/`. The displayed cards are derived
 * 1:1 into application positions via `getApplicationPositions()` below.
 *
 * Titles come from `rename-manifest.csv` `JobTitle`, verified against the actual
 * on-disk filename; nothing is invented. Links use the real `readdirSync` name
 * (so `–` vs `-`, `&`, spaces, and source misspellings like `PROGRAMER` are
 * preserved). PDFs are validated (non-empty + `%PDF-`); invalid files are
 * omitted. No `status`, `category`, `location`, `employmentType`, `summary`, or
 * `salary` is inferred.
 */
export type JobDescription = {
  /** Stable slug derived from the file name. */
  slug: string
  /** `rename-manifest` `JobTitle`, or the filename stem if unmatched. */
  title: string
  /** Actual on-disk file name. */
  fileName: string
  /** Same-origin URL, URL-encoded. */
  href: string
  /** Original downloaded name from `rename-manifest` `OldName`. */
  originalName?: string
  /** Original source URL from `rename-manifest` `Url`. */
  sourceUrl?: string
}

export type JobDescriptionsReport = {
  pdfCount: number
  manifestRowCount: number
  /** PDFs with no matching `rename-manifest` row. */
  unmatchedPdfs: string[]
  /** `rename-manifest` rows with no matching PDF on disk. */
  unmatchedManifestRows: string[]
  /** Human-readable discrepancies (never auto-fixed). */
  discrepancies: string[]
  /** Invalid/empty PDFs omitted from output. */
  omittedInvalidPdfs: string[]
}

const JOB_DESCRIPTIONS_DIRECTORY = join(process.cwd(), 'public', 'RokuManagement_JobDescriptions')
const RENAME_MANIFEST_FILE = 'rename-manifest.csv'
const JOB_DESCRIPTIONS_HREF_PREFIX = '/RokuManagement_JobDescriptions/'

function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const ch = text[i] as string
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else if (ch === '\r') {
      // ignore CR; CRLF handled by \n branch
    } else {
      field += ch
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  return rows
}

/** Real PDF: exists, is a file, non-empty, starts with `%PDF-`. Reads ≤1024 bytes. */
function isRealPdfFile(filePath: string): boolean {
  try {
    const stats = statSync(filePath)
    if (!stats.isFile() || stats.size === 0) return false

    const fd = openSync(filePath, 'r')
    try {
      const buffer = Buffer.alloc(1024)
      const bytesRead = readSync(fd, buffer, 0, 1024, 0)
      return buffer.subarray(0, bytesRead).toString('latin1').includes('%PDF-')
    } finally {
      closeSync(fd)
    }
  } catch {
    return false
  }
}

function stripPdfExtension(name: string): string {
  return name.replace(/\.pdf$/i, '')
}

/** Normalize for matching only; the link always uses the real disk name. */
function normalizeForMatch(name: string): string {
  return stripPdfExtension(name)
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[\u2010-\u2015\u2212]/g, '-') // hyphens/dashes incl. en-dash
    .toLowerCase()
}

function slugify(name: string): string {
  return stripPdfExtension(name)
    .toLowerCase()
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

type RenameManifestRow = {
  oldName: string
  newName: string
  jobTitle: string
  url: string
  status: string
}

function readRenameManifest(directory: string): RenameManifestRow[] {
  let raw: string
  try {
    raw = readFileSync(join(directory, RENAME_MANIFEST_FILE), 'utf8')
  } catch {
    return []
  }

  const rows = parseCsv(raw)
  if (rows.length === 0) return []

  const header = rows[0]!.map((h) => h.trim())
  const idx = (name: string) => header.indexOf(name)
  const col = (row: string[], name: string) => {
    const i = idx(name)
    return i >= 0 ? (row[i] ?? '').trim() : ''
  }

  return rows
    .slice(1)
    .filter((row) => row.some((cell) => cell.trim() !== ''))
    .map((row) => ({
      oldName: col(row, 'OldName'),
      newName: col(row, 'NewName'),
      jobTitle: col(row, 'JobTitle'),
      url: col(row, 'Url'),
      status: col(row, 'Status'),
    }))
}

function loadJobDescriptions(): { items: JobDescription[]; report: JobDescriptionsReport } {
  let pdfFiles: string[] = []
  try {
    pdfFiles = readdirSync(JOB_DESCRIPTIONS_DIRECTORY).filter((f) => /\.pdf$/i.test(f))
  } catch {
    pdfFiles = []
  }

  const manifest = readRenameManifest(JOB_DESCRIPTIONS_DIRECTORY)
  const discrepancies: string[] = []
  const omittedInvalidPdfs: string[] = []
  const matchedManifest = new Set<number>()

  const items: JobDescription[] = []

  for (const fileName of pdfFiles) {
    const filePath = join(JOB_DESCRIPTIONS_DIRECTORY, fileName)

    if (!isRealPdfFile(filePath)) {
      omittedInvalidPdfs.push(fileName)
      discrepancies.push(`invalid or empty PDF omitted: ${fileName}`)
      continue
    }

    const key = normalizeForMatch(fileName)
    const matchIndex = manifest.findIndex(
      (row, i) =>
        !matchedManifest.has(i) &&
        (normalizeForMatch(row.newName) === key ||
          normalizeForMatch(row.jobTitle) === key ||
          normalizeForMatch(row.oldName) === key)
    )

    let jobTitle = stripPdfExtension(fileName)
    let originalName: string | undefined
    let sourceUrl: string | undefined

    if (matchIndex >= 0) {
      matchedManifest.add(matchIndex)
      const row = manifest[matchIndex]!
      jobTitle = row.jobTitle || jobTitle
      originalName = row.oldName || undefined
      sourceUrl = row.url || undefined

      // exact-name check (not normalized): surface source inconsistencies
      if (row.newName && stripPdfExtension(row.newName) !== stripPdfExtension(fileName)) {
        discrepancies.push(
          `manifest NewName "${row.newName}" differs from on-disk file "${fileName}"`
        )
      }
      if (row.jobTitle && normalizeForMatch(row.jobTitle) !== key) {
        discrepancies.push(`JobTitle "${row.jobTitle}" differs from on-disk "${fileName}"`)
      }
      if (row.status && row.status !== 'renamed') {
        discrepancies.push(`manifest status "${row.status}" for "${fileName}"`)
      }
    } else {
      discrepancies.push(`no rename-manifest row for on-disk file "${fileName}"`)
    }

    items.push({
      slug: slugify(fileName),
      title: jobTitle,
      fileName,
      href: JOB_DESCRIPTIONS_HREF_PREFIX + encodeURIComponent(fileName),
      originalName,
      sourceUrl,
    })
  }

  const unmatchedPdfs = pdfFiles.filter(
    (f) => !items.some((it) => it.fileName === f) && !omittedInvalidPdfs.includes(f)
  )
  const unmatchedManifestRows = manifest
    .filter((_, i) => !matchedManifest.has(i))
    .map((row) => row.newName || row.oldName)

  // detect duplicate slugs
  const seen = new Map<string, number>()
  for (const it of items) seen.set(it.slug, (seen.get(it.slug) ?? 0) + 1)
  for (const [slug, count] of seen) {
    if (count > 1) discrepancies.push(`duplicate slug "${slug}" (${count}x)`)
  }

  items.sort((a, b) => a.title.localeCompare(b.title))

  return {
    items,
    report: {
      pdfCount: pdfFiles.length,
      manifestRowCount: manifest.length,
      unmatchedPdfs,
      unmatchedManifestRows,
      discrepancies,
      omittedInvalidPdfs,
    },
  }
}

const loaded = loadJobDescriptions()

/** Job-description PDFs; each displayed card is also an application position (see `getApplicationPositions` below). */
export const JOB_DESCRIPTIONS: JobDescription[] = loaded.items

export type ApplicationPosition = {
  /** Stable identifier derived from the displayed job-description card. */
  id: string
  /** Canonical position title shown on the card and submitted by the form. */
  title: string
}

/**
 * Positions applicants can apply for, derived 1:1 from the displayed
 * job-description PDF cards. This is the single source shared by the
 * Careers listings, the application autocomplete, Apply Now preselection,
 * and server-side validation.
 */
export function getApplicationPositions(): ApplicationPosition[] {
  return JOB_DESCRIPTIONS.map((item) => ({ id: item.slug, title: item.title }))
}

export function findApplicationPositionById(id: string): ApplicationPosition | undefined {
  const normalizedId = id.trim()
  if (!normalizedId) return undefined

  return getApplicationPositions().find((position) => position.id === normalizedId)
}

export function findApplicationPositionByTitle(title: string): ApplicationPosition | undefined {
  const normalizedTitle = title.trim().toLowerCase()
  if (!normalizedTitle) return undefined

  return getApplicationPositions().find(
    (position) => position.title.trim().toLowerCase() === normalizedTitle
  )
}

/** Integrity/discrepancy report (surfaced in build + tests; nothing auto-fixed). */
export const jobDescriptionsReport: JobDescriptionsReport = loaded.report
