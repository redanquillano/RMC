import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'

vi.mock('server-only', () => ({}))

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
  expect(screen.queryByLabelText(/Position applied for/)).not.toBeInTheDocument()
  expect(screen.queryByText(/not currently advertised/)).not.toBeInTheDocument()
})

test('only offers general inquiry categories; no recruitment option', async () => {
  await renderContact({})

  // shadcn Select renders options in a portal when opened; assert no
  // recruitment UI is present and the safe default is shown.
  expect(screen.getByRole('combobox', { name: /Inquiry type/ })).toHaveTextContent(
    'Free consultation'
  )
  expect(screen.queryByRole('option', { name: /resume/i })).not.toBeInTheDocument()
  expect(screen.queryByRole('option', { name: /submit resume/i })).not.toBeInTheDocument()
  expect(screen.queryByLabelText(/Position applied for/)).not.toBeInTheDocument()
  expect(screen.queryByLabelText(/resume/i)).not.toBeInTheDocument()
})

test('ignores recruitment query parameters and falls back safely', async () => {
  await renderContact({
    type: 'resume',
    position: '<script>alert(1)</script>',
  })

  // `resume` is not a valid inquiry type; safe fallback to consultation.
  expect(screen.getByRole('combobox', { name: /Inquiry type/ })).toHaveTextContent(
    'Free consultation'
  )
  expect(screen.queryByText(/not currently advertised/i)).not.toBeInTheDocument()
  expect(screen.queryByLabelText(/Position applied for/)).not.toBeInTheDocument()
  expect(screen.queryByText(/<script>alert/)).not.toBeInTheDocument()
  expect(screen.getByLabelText(/^Message/)).toHaveValue('')
})

test('falls back safely for an unknown inquiry type', async () => {
  await renderContact({ type: 'not-a-real-type' })

  expect(screen.getByRole('combobox', { name: /Inquiry type/ })).toHaveTextContent(
    'Free consultation'
  )
})
