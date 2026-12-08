import 'server-only'
import {
  ALLOWED_EXTENSIONS,
  MAX_FILE_SIZE,
  MAX_FILES,
  MAX_TOTAL_FILE_SIZE,
  MIME_BY_EXTENSION,
  type AllowedExtension,
} from '@/features/contact/constants'

export type ValidatedFile = {
  displayName: string
  extension: AllowedExtension
  mimeType: string
  size: number
  buffer: Buffer
}

export type FileValidationResult =
  | { ok: true; files: ValidatedFile[] }
  | { ok: false; message: string }

export type ValidateUploadedFilesOptions = {
  allowedExtensions?: readonly AllowedExtension[]
  ignoreDeclaredMimeType?: boolean
}

const OLE_SIGNATURE = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])

function extensionOf(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() ?? ''
}

function sanitizeBaseName(filename: string): string {
  const base = filename.replace(/\\/g, '/').split('/').pop() ?? 'file'
  return base
    .normalize('NFKD')
    .replace(/[^\w.\- ]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/\.{2,}/g, '.')
    .replace(/^[.-]+/, '')
}

function displayNameForFile(filename: string, extension: AllowedExtension): string {
  const safe = sanitizeBaseName(filename) || `file.${extension}`
  const suffix = `.${extension}`
  const stem = safe.toLowerCase().endsWith(suffix)
    ? safe.slice(0, -suffix.length)
    : safe.replace(/\.[^.]+$/, '')
  const cleanStem = (stem || 'file').slice(0, 80)
  return `${cleanStem}${suffix}`.slice(0, 120)
}

function hasExpectedMagic(extension: AllowedExtension, buffer: Buffer): boolean {
  if (extension === 'pdf') {
    return buffer.subarray(0, 5).toString('latin1') === '%PDF-'
  }

  if (extension === 'doc') {
    return buffer.subarray(0, 8).equals(OLE_SIGNATURE)
  }

  return (
    buffer.length >= 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04 &&
    buffer.includes('[Content_Types].xml') &&
    buffer.includes('word/')
  )
}

export async function validateUploadedFiles(
  files: File[],
  options: ValidateUploadedFilesOptions = {}
): Promise<FileValidationResult> {
  const allowedExtensions = options.allowedExtensions ?? ALLOWED_EXTENSIONS
  const isPdfOnly = allowedExtensions.length === 1 && allowedExtensions[0] === 'pdf'
  const nonEmpty = files.filter((file) => file.size > 0 || file.name.length > 0)

  if (nonEmpty.length > MAX_FILES) {
    return { ok: false, message: `Please upload no more than ${MAX_FILES} files.` }
  }

  const validated: ValidatedFile[] = []
  let totalSize = 0

  for (const file of nonEmpty) {
    if (file.size === 0) {
      return { ok: false, message: 'One of the selected files is empty.' }
    }
    if (file.size > MAX_FILE_SIZE) {
      return { ok: false, message: 'Each file must be 10 MB or smaller.' }
    }

    const extension = extensionOf(file.name)
    if (!allowedExtensions.includes(extension as AllowedExtension)) {
      return {
        ok: false,
        message: isPdfOnly
          ? 'Only PDF files can be uploaded.'
          : 'Only PDF, DOC, or DOCX files can be uploaded.',
      }
    }

    const allowedExtension = extension as AllowedExtension
    const canonicalMime = MIME_BY_EXTENSION[allowedExtension]
    const providedMime = file.type.toLowerCase()
    if (
      !options.ignoreDeclaredMimeType &&
      providedMime &&
      providedMime !== 'application/octet-stream' &&
      providedMime !== canonicalMime
    ) {
      return { ok: false, message: 'One of the selected files does not match its file type.' }
    }

    let buffer: Buffer
    try {
      buffer = Buffer.from(await file.arrayBuffer())
    } catch {
      return { ok: false, message: 'One of the selected files could not be read.' }
    }

    if (!hasExpectedMagic(allowedExtension, buffer)) {
      return {
        ok: false,
        message: isPdfOnly
          ? 'The selected file does not appear to be a valid PDF.'
          : 'One of the selected files does not appear to be a valid PDF, DOC, or DOCX file.',
      }
    }

    totalSize += buffer.length
    validated.push({
      displayName: displayNameForFile(file.name, allowedExtension),
      extension: allowedExtension,
      mimeType: canonicalMime,
      size: buffer.length,
      buffer,
    })
  }

  if (totalSize > MAX_TOTAL_FILE_SIZE) {
    return {
      ok: false,
      message: `Attachments must total ${MAX_TOTAL_FILE_SIZE / (1024 * 1024)} MB or less.`,
    }
  }

  return { ok: true, files: validated }
}
