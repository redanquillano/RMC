import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'

vi.mock('server-only', () => ({}))
vi.mock('@/features/careers/data/positions', async () => {
  const actual = await vi.importActual<typeof import('@/features/careers/data/positions')>(
    '@/features/careers/data/positions'
  )
  return { ...actual, findOpenPositionByTitle: vi.fn(() => undefined) }
})

import ContactPage from './page'

afterEach(cleanup)

async function renderContact(searchParams: Record<string, string | string[]>) {
  return render(await ContactPage({ searchParams: Promise.resolve(searchParams) }))
}

test('keeps ordinary contact behavior when no query parameters are present', async () => {
  await renderContact({})

  expect(screen.getByRole('combobox', { name: /Inquiry type/ })).toHaveTextContent(
    'Free consultation'
  )
  expect(screen.queryByLabelText(/Position applied for/)).not.toBeInTheDocument()
  expect(screen.queryByText(/not currently advertised/)).not.toBeInTheDocument()
})

test('selects resume inquiry and safely shows an unknown position without activating it', async () => {
  await renderContact({
    type: 'resume',
    position: '<script>alert(1)</script>',
  })

  expect(screen.getByRole('combobox', { name: /Inquiry type/ })).toHaveTextContent('Submit resume')
  expect(screen.getByText(/not currently advertised/i)).toBeInTheDocument()
  expect(screen.getByLabelText(/Position applied for/)).toHaveValue('')
  expect(screen.getByLabelText(/^Message/)).toHaveValue(
    'I would like to submit my resume for consideration for future opportunities. Please find my resume attached.'
  )
  expect(screen.queryByText(/<script>alert/)).not.toBeInTheDocument()
})

test('falls back safely for an unknown inquiry type', async () => {
  await renderContact({ type: 'not-a-real-type' })

  expect(screen.getByRole('combobox', { name: /Inquiry type/ })).toHaveTextContent(
    'Free consultation'
  )
})
