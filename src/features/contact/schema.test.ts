import { describe, expect, test } from 'vitest'
import { contactFormSchema, getFieldErrors } from './schema'

const valid = {
  type: 'consultation',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  phone: '+1 804 555 0100',
  company: 'Analytical Engines',
  message: 'We would like to discuss acquisition support for an upcoming program.',
  website: '',
}

describe('contactFormSchema', () => {
  test('accepts a valid submission and trims text', () => {
    const result = contactFormSchema.safeParse({
      ...valid,
      name: '  Ada Lovelace  ',
      message: `  ${valid.message}  `,
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.name).toBe('Ada Lovelace')
      expect(result.data.message).toBe(valid.message)
    }
  })

  test('rejects an invalid email', () => {
    const result = contactFormSchema.safeParse({ ...valid, email: 'not-an-email' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(getFieldErrors(result.error).email).toBe('Enter a valid email address.')
    }
  })

  test('rejects a short message', () => {
    const result = contactFormSchema.safeParse({ ...valid, message: 'Too short' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(getFieldErrors(result.error).message).toContain('at least 20 characters')
    }
  })

  test('accepts a sanitized optional position applied for', () => {
    const result = contactFormSchema.safeParse({
      ...valid,
      type: 'resume',
      position: '  Software Engineer II  ',
      message: 'I would like to apply for this verified role with my resume attached.',
    })

    expect(result.success).toBe(true)
    if (result.success) expect(result.data.position).toBe('Software Engineer II')
  })

  test('rejects an overlong position', () => {
    const result = contactFormSchema.safeParse({ ...valid, position: 'x'.repeat(161) })
    expect(result.success).toBe(false)
  })

  test('rejects an unknown inquiry type', () => {
    const result = contactFormSchema.safeParse({ ...valid, type: 'sales' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(getFieldErrors(result.error).type).toBe('Choose an inquiry type.')
    }
  })
})
