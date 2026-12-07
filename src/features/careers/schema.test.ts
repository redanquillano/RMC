import { describe, expect, test } from 'vitest'
import { careersApplicationSchema, getFieldErrors } from './schema'

const valid = {
  fullName: 'Ada Lovelace',
  email: 'ada@example.com',
  position: 'Analyst I',
  website: '',
}

describe('careersApplicationSchema', () => {
  test('accepts a valid scalar submission and trims', () => {
    const result = careersApplicationSchema.safeParse({ ...valid, fullName: '  Ada Lovelace  ' })
    expect(result.success).toBe(true)
    if (result.success) expect(result.data.fullName).toBe('Ada Lovelace')
  })

  test('requires full name', () => {
    expect(careersApplicationSchema.safeParse({ ...valid, fullName: '' }).success).toBe(false)
    expect(careersApplicationSchema.safeParse({ ...valid, fullName: ' ' }).success).toBe(false)
  })

  test('requires a valid email', () => {
    expect(careersApplicationSchema.safeParse({ ...valid, email: 'not-an-email' }).success).toBe(
      false
    )
    expect(careersApplicationSchema.safeParse({ ...valid, email: '' }).success).toBe(false)
  })

  test('requires a position selection', () => {
    const result = careersApplicationSchema.safeParse({ ...valid, position: '' })
    expect(result.success).toBe(false)
    if (!result.success) expect(getFieldErrors(result.error).position).toBeTruthy()
  })

  test('is a separate schema with no contact fields', () => {
    const result = careersApplicationSchema.safeParse({
      ...valid,
      message: 'extra',
      type: 'consultation',
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect('message' in result.data).toBe(false)
      expect('type' in result.data).toBe(false)
    }
  })
})
