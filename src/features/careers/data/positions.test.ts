import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, test, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import {
  POSITIONS,
  findPositionByTitle,
  getPositions,
  isValidJobDescriptionPdf,
  sanitizePositionQuery,
} from './positions'

beforeEach(() => {
  POSITIONS.length = 0
})

describe('careers positions', () => {
  test('keeps the production catalog empty until verified listings are added', () => {
    expect(POSITIONS).toEqual([])
    expect(getPositions()).toEqual([])
  })

  test('returns every listed position and hides a missing job-description PDF', () => {
    POSITIONS.push(
      {
        id: 'verified-role',
        title: 'Verified Role',
        category: 'Verified Category',
        descriptionFile: '/careers/missing-job-description.pdf',
      },
      { id: 'second-role', title: 'Second Role', category: 'Verified Category' }
    )

    const positions = getPositions()

    expect(positions).toHaveLength(2)
    expect(positions.map((position) => position.title)).toEqual(['Verified Role', 'Second Role'])
    expect(positions[0]?.descriptionFile).toBeUndefined()
  })

  test('matches a listed title without trusting arbitrary query text', () => {
    POSITIONS.push({
      id: 'listed-role',
      title: 'Listed Role',
      category: 'Category',
    })

    expect(findPositionByTitle(' listed role ')?.id).toBe('listed-role')
    expect(findPositionByTitle('<script>alert(1)</script>')).toBeUndefined()
    expect(findPositionByTitle('Unlisted Role')).toBeUndefined()
  })

  test('rejects empty or invalid PDFs and accepts a real PDF header', () => {
    const directory = mkdtempSync(join(tmpdir(), 'rmc-careers-'))

    try {
      const emptyPdf = join(directory, 'empty.pdf')
      const invalidPdf = join(directory, 'invalid.pdf')
      const validPdf = join(directory, 'job-description.pdf')

      writeFileSync(emptyPdf, '')
      writeFileSync(invalidPdf, 'not a pdf')
      writeFileSync(validPdf, '%PDF-1.7\nsample job description\n%%EOF')

      expect(isValidJobDescriptionPdf(emptyPdf)).toBe(false)
      expect(isValidJobDescriptionPdf(invalidPdf)).toBe(false)
      expect(isValidJobDescriptionPdf(validPdf)).toBe(true)
      expect(isValidJobDescriptionPdf(join(directory, 'missing.pdf'))).toBe(false)
    } finally {
      rmSync(directory, { recursive: true, force: true })
    }
  })

  test('sanitizes position queries and removes control characters', () => {
    expect(sanitizePositionQuery('  Role\u0000\r\nName  ')).toBe('RoleName')
    expect(sanitizePositionQuery('x'.repeat(200))).toHaveLength(160)
  })
})
