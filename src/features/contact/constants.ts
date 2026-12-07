// General business inquiries only. Recruitment applications are handled by the
// dedicated Careers application form (`/careers` + `POST /api/careers/apply`),
// never through the contact form.
export const INQUIRY_TYPE_VALUES = ['consultation', 'partnership', 'rfp'] as const
export type InquiryType = (typeof INQUIRY_TYPE_VALUES)[number]

export const INQUIRY_TYPES: { value: InquiryType; label: string }[] = [
  { value: 'consultation', label: 'Free consultation' },
  { value: 'partnership', label: 'Partnership inquiry' },
  { value: 'rfp', label: 'Request for proposal' },
]

export const MAX_FILES = 3
export const MAX_FILE_SIZE = 10 * 1024 * 1024
// Attachments travel in the request body and the notification email. Keep the
// combined size below common serverless request limits (4.5 MB) and Resend's
// 40 MB attachment limit.
export const MAX_TOTAL_FILE_SIZE = 4 * 1024 * 1024

export const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx'] as const
export type AllowedExtension = (typeof ALLOWED_EXTENSIONS)[number]

export const MIME_BY_EXTENSION: Record<AllowedExtension, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
}

export const ALLOWED_MIME_TYPES = Object.values(MIME_BY_EXTENSION)

export const FILE_ACCEPT = [
  ...ALLOWED_EXTENSIONS.map((extension) => `.${extension}`),
  ...ALLOWED_MIME_TYPES,
].join(',')

export function getInquiryLabel(type: InquiryType): string {
  return INQUIRY_TYPES.find((entry) => entry.value === type)?.label ?? 'Inquiry'
}

export function validateSelectedFiles(files: File[]): string | null {
  if (files.length > MAX_FILES) {
    return `Please upload no more than ${MAX_FILES} files.`
  }

  for (const file of files) {
    if (file.size === 0) return 'One of the selected files is empty.'
    if (file.size > MAX_FILE_SIZE) {
      return `Each file must be 10 MB or smaller. “${file.name}” is too large.`
    }

    const extension = file.name.split('.').pop()?.toLowerCase()
    if (!extension || !ALLOWED_EXTENSIONS.includes(extension as AllowedExtension)) {
      return 'Only PDF, DOC, or DOCX files can be uploaded.'
    }

    const mime = file.type.toLowerCase()
    if (
      mime &&
      mime !== 'application/octet-stream' &&
      mime !== MIME_BY_EXTENSION[extension as AllowedExtension]
    ) {
      return 'One of the selected files does not match its file type.'
    }
  }

  const totalSize = files.reduce((sum, file) => sum + file.size, 0)
  if (totalSize > MAX_TOTAL_FILE_SIZE) {
    return `Attachments must total ${MAX_TOTAL_FILE_SIZE / (1024 * 1024)} MB or less.`
  }

  return null
}
