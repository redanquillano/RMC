import { z } from 'zod'

// Reuse the shared zod error helper; it is pure and type-agnostic.
export { getFieldErrors } from '@/features/contact/schema'

/**
 * Careers application schema. This is a SEPARATE submission type from general
 * contact inquiries (`contactFormSchema`); it shares no fields with it.
 *
 * Scalar fields are validated here. The `position` value must additionally name
 * a position derived from the displayed job-description cards; that is
 * re-checked server-side via `findApplicationPositionByTitle()` (see
 * `careersService`) and can never be satisfied by a query parameter, hidden
 * field, or free text. The resume file is validated
 * separately on the server (extension + MIME + magic bytes + size + exactly one
 * file); it is never accepted as a filename string or URL.
 */

/** Hidden honeypot field name; bots that fill it are silently ignored. */
export const CAREERS_HONEYPOT_FIELD = 'website'
/** Multipart field name for the required resume upload. */
export const CAREERS_RESUME_FIELD = 'resume'
/** Multipart field name for the Turnstile token. */
export const CAREERS_TURNSTILE_FIELD = 'turnstileToken'

/** Email body constants for Outlook -> SharePoint routing consistency. */
export const CAREERS_APPLICATION_SUBJECT_PREFIX = '[CAREERS APPLICATION]'
export const CAREERS_SUBMISSION_TYPE = 'Careers Application'

export const MAX_FULL_NAME_LENGTH = 120
export const MAX_EMAIL_LENGTH = 254
export const MAX_POSITION_LENGTH = 160

export const careersApplicationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(MAX_FULL_NAME_LENGTH, `Please keep your name under ${MAX_FULL_NAME_LENGTH} characters.`),
  email: z
    .string()
    .trim()
    .max(MAX_EMAIL_LENGTH, `Please keep your email under ${MAX_EMAIL_LENGTH} characters.`)
    .email('Enter a valid email address.'),
  position: z
    .string()
    .trim()
    .min(1, 'Choose the position you are applying for.')
    .max(MAX_POSITION_LENGTH, `Please keep the position under ${MAX_POSITION_LENGTH} characters.`),
  /** Honeypot. Must remain empty; a filled value marks the submission as spam. */
  [CAREERS_HONEYPOT_FIELD]: z.string().max(200).optional(),
})

export type CareersApplicationValues = z.infer<typeof careersApplicationSchema>
