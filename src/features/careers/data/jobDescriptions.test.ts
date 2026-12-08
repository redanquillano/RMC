import { describe, expect, test, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import {
  JOB_DESCRIPTIONS,
  findApplicationPositionById,
  findApplicationPositionByTitle,
  getApplicationPositions,
  jobDescriptionsReport,
} from './jobDescriptions'
import { POSITIONS } from './positions'

describe('JOB_DESCRIPTIONS', () => {
  test('loads all 85 real PDFs, keeps POSITIONS separate', () => {
    expect(JOB_DESCRIPTIONS).toHaveLength(85)
    expect(jobDescriptionsReport.pdfCount).toBe(85)
    expect(POSITIONS).toEqual([]) // no invented openings
  })

  test('links the real on-disk filename, URL-encoded, same-origin', () => {
    for (const item of JOB_DESCRIPTIONS) {
      expect(item.href.startsWith('/RokuManagement_JobDescriptions/')).toBe(true)
      expect(item.href.endsWith('.pdf')).toBe(true)
      expect(item.href).toContain(encodeURIComponent(item.fileName))
      expect(item.href.includes('..')).toBe(false)
    }
  })

  test('title comes from rename-manifest JobTitle / stem; nothing invented', () => {
    const accountManager = JOB_DESCRIPTIONS.find((i) => i.fileName === 'ACCOUNT MANAGER – 1.pdf')
    expect(accountManager).toBeDefined()
    expect(accountManager!.title).toBe('ACCOUNT MANAGER – 1')
    expect(accountManager!.href).toContain(encodeURIComponent('ACCOUNT MANAGER – 1.pdf'))
    expect(accountManager!.slug).toBe('account-manager-1')

    // no invented optional fields
    for (const item of JOB_DESCRIPTIONS) {
      expect(item).not.toHaveProperty('status')
      expect(item).not.toHaveProperty('category')
      expect(item).not.toHaveProperty('location')
      expect(item).not.toHaveProperty('employmentType')
      expect(item).not.toHaveProperty('summary')
      expect(item).not.toHaveProperty('salary')
    }
  })

  test('preserves source misspelling PROGRAMER (does not fix user content)', () => {
    const titles = JOB_DESCRIPTIONS.map((i) => i.title)
    expect(titles).toContain('APPLICATIONS PROGRAMER II')
    expect(titles).toContain('APPLICATIONS PROGRAMER III')
    expect(titles).toContain('APPLICATIONS PROGRAMMER I')
  })

  test('no duplicate slugs; stable slugs', () => {
    const slugs = JOB_DESCRIPTIONS.map((i) => i.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(slugs).toContain('sme-i-cs')
    expect(slugs).toContain('applications-programer-ii')
  })

  test('derives one selectable application position per displayed PDF card', () => {
    const positions = getApplicationPositions()

    expect(positions).toHaveLength(JOB_DESCRIPTIONS.length)
    expect(positions).toEqual(
      JOB_DESCRIPTIONS.map((item) => ({ id: item.slug, title: item.title }))
    )
    expect(findApplicationPositionById('account-manager-1')).toEqual({
      id: 'account-manager-1',
      title: 'ACCOUNT MANAGER – 1',
    })
    expect(findApplicationPositionByTitle(' account manager – 1 ')?.id).toBe('account-manager-1')
    expect(findApplicationPositionById('not-a-position')).toBeUndefined()
    expect(findApplicationPositionByTitle('Not A Position')).toBeUndefined()
  })

  test('report tracks matching + discrepancies, no invalid PDFs', () => {
    expect(jobDescriptionsReport.pdfCount).toBe(85)
    expect(jobDescriptionsReport.omittedInvalidPdfs).toEqual([])
    expect(jobDescriptionsReport.unmatchedPdfs).toEqual([])
    expect(jobDescriptionsReport.unmatchedManifestRows).toEqual([])
    expect(jobDescriptionsReport.manifestRowCount).toBe(85)
    expect(Array.isArray(jobDescriptionsReport.discrepancies)).toBe(true)
    // en-dash source name preserved exactly on disk + in manifest (verified bytes)
    expect(JOB_DESCRIPTIONS.some((i) => i.fileName === 'ACCOUNT MANAGER – 1.pdf')).toBe(true)
  })
})
