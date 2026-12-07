import { z } from 'zod'
import { INQUIRY_TYPE_VALUES } from './constants'

export const contactFormSchema = z.object({
  type: z.enum(INQUIRY_TYPE_VALUES, { message: 'Choose an inquiry type.' }),
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(120, 'Please keep your name under 120 characters.'),
  email: z
    .string()
    .trim()
    .max(254, 'Please keep your email under 254 characters.')
    .email('Enter a valid email address.'),
  phone: z.string().trim().max(40, 'Please keep your phone number under 40 characters.').optional(),
  company: z
    .string()
    .trim()
    .max(160, 'Please keep your company name under 160 characters.')
    .optional(),
  // No recruitment fields. `position`, `resume`, applicant data, etc. are not
  // accepted on the general inquiry schema; use the Careers application form.
  message: z
    .string()
    .trim()
    .min(20, 'Please tell us a little more (at least 20 characters).')
    .max(5000, 'Please keep your message under 5,000 characters.'),
  website: z.string().max(200).optional(),
})

export type ContactFormValues = z.infer<typeof contactFormSchema>

export function getFieldErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {}
  for (const issue of error.issues) {
    const field = issue.path[0]
    if (typeof field === 'string' && !fieldErrors[field]) {
      fieldErrors[field] = issue.message
    }
  }
  return fieldErrors
}
