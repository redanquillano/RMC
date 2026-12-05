import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, test, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import {
  POSITIONS,
  findOpenPositionByTitle,
  getOpenPositions,
  isValidJobDescriptionPdf,
  sanitizePositionQuery,
} from './positions'

beforeEach(() => {
  POSITIONS.length = 0
})

describe('careers positions', () => {
  test('keeps the production catalog empty until verified openings are added', () => {
    expect(POSITIONS).toEqual([])
    expect(getOpenPositions()).toEqual([])
  })

  test('returns only open positions and hides a missing job-description PDF', () => {
    POSITIONS.push(
      {
        id: 'verified-open-role',
        title: 'Verified Open Role',
        category: 'Verified Category',
        status: 'open',
        descriptionFile: '/careers/missing-job-description.pdf',
      },
      { id: 'closed-role', title: 'Closed Role', category: 'Verified Category', status: 'closed' }
    )

    const openPositions = getOpenPositions()

    expect(openPositions).toHaveLength(1)
    expect(openPositions[0]?.title).toBe('Verified Open Role')
    expect(openPositions[0]?.descriptionFile).toBeUndefined()
  })

  test('matches an open title without trusting arbitrary query text', () => {
    POSITIONS.push({
      id: 'open-role',
      title: 'Open Role',
      category: 'Category',
      status: 'open',
    })

    expect(findOpenPositionByTitle(' open role ')?.id).toBe('open-role')
    expect(findOpenPositionByTitle('<script>alert(1)</script>')).toBeUndefined()
    expect(findOpenPositionByTitle('Closed Role')).toBeUndefined()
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
