import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ApplicationPosition } from '@/features/careers/data/jobDescriptions'
import { JobApplicationForm } from './JobApplicationForm'

const positions: ApplicationPosition[] = [
  { id: 'analyst-1', title: 'Analyst I' },
  { id: 'pm-1', title: 'Program Manager' },
]

const pdfFile = () =>
  new File([Buffer.from('%PDF-1.7 resume')], 'resume.pdf', { type: 'application/pdf' })

afterEach(cleanup)

beforeEach(() => {
  vi.restoreAllMocks()
})

function fillScalars() {
  fireEvent.change(screen.getByLabelText(/Full Name/), { target: { value: 'Ada Lovelace' } })
  fireEvent.change(screen.getByLabelText(/Email Address/), { target: { value: 'ada@example.com' } })
}

describe('JobApplicationForm', () => {
  test('has accessible required fields + every approved position as a separate option', () => {
    render(<JobApplicationForm positions={positions} initialPosition="Analyst I" />)

    expect(screen.getByLabelText(/Full Name/)).toHaveAttribute('required')
    expect(screen.getByLabelText(/Email Address/)).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText(/Email Address/)).toHaveAttribute('required')
    expect(screen.getByLabelText(/Resume Upload/)).toHaveAttribute('required')
    expect(screen.getByLabelText(/Resume Upload/)).toHaveAttribute('accept', '.pdf,application/pdf')
    expect(screen.getByText(/PDF only/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Submit Application' })).toBeInTheDocument()
    // searchable combobox (not a free-text-only field)
    expect(screen.getByRole('combobox', { name: /Position Applying For/ })).toBeInTheDocument()
  })

  test('focus shows all positions, typing filters, and selection populates the canonical title', () => {
    render(<JobApplicationForm positions={positions} />)

    const input = screen.getByRole('combobox', { name: /Position Applying For/ })
    fireEvent.focus(input)

    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Analyst I',
      'Program Manager',
    ])

    fireEvent.change(input, { target: { value: 'analyst' } })
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Analyst I'])

    fireEvent.change(input, { target: { value: 'zzz-no-match' } })
    expect(screen.getByText('No matching positions found')).toBeInTheDocument()

    fireEvent.change(input, { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: 'Program Manager' }))
    expect(input).toHaveValue('Program Manager')
  })

  test('keyboard selection works and arbitrary typed text cannot be submitted', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }))
    render(<JobApplicationForm positions={positions} />)

    fillScalars()
    fireEvent.change(screen.getByLabelText(/Resume Upload/), { target: { files: [pdfFile()] } })

    const input = screen.getByRole('combobox', { name: /Position Applying For/ })
    fireEvent.focus(input)
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(input).toHaveValue('Program Manager')

    fireEvent.change(input, { target: { value: 'CEO of Everything' } })
    fireEvent.click(screen.getByRole('button', { name: 'Submit Application' }))

    await waitFor(() =>
      expect(screen.getByText(/Choose the position you are applying for/)).toBeInTheDocument()
    )
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  test('empty position list => enabled required dropdown and submit with no availability message', () => {
    render(<JobApplicationForm positions={[]} />)

    expect(screen.getByRole('combobox', { name: /Position Applying For/ })).not.toBeDisabled()
    expect(screen.getByRole('button', { name: 'Submit Application' })).not.toBeDisabled()
    expect(screen.queryByText(/no available positions/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/currently no open positions/i)).not.toBeInTheDocument()
  })

  test('client blocks submission without a resume', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response('{}', { status: 200 }))
    render(<JobApplicationForm positions={positions} initialPosition="Analyst I" />)

    fillScalars()
    fireEvent.click(screen.getByRole('button', { name: 'Submit Application' }))

    await waitFor(() =>
      expect(screen.getAllByText(/attach your resume/i).length).toBeGreaterThan(0)
    )
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  test('rejects an unsupported resume type', async () => {
    render(<JobApplicationForm positions={positions} initialPosition="Analyst I" />)

    const bad = new File(['not a resume'], 'resume.txt', { type: 'text/plain' })
    fireEvent.change(screen.getByLabelText(/Resume Upload/), { target: { files: [bad] } })

    await waitFor(() =>
      expect(screen.getByText(/Only PDF files can be uploaded/)).toBeInTheDocument()
    )
    expect(screen.queryByText('resume.txt')).not.toBeInTheDocument()
  })

  test('shows selected filename, supports replace + remove', async () => {
    render(<JobApplicationForm positions={positions} initialPosition="Analyst I" />)

    fireEvent.change(screen.getByLabelText(/Resume Upload/), { target: { files: [pdfFile()] } })
    await waitFor(() => expect(screen.getByText('resume.pdf')).toBeInTheDocument())

    // replace
    const replacement = new File([Buffer.from('%PDF-1.4 other')], 'other-resume.pdf', {
      type: 'application/pdf',
    })
    fireEvent.change(screen.getByLabelText(/Resume Upload/), { target: { files: [replacement] } })
    await waitFor(() => expect(screen.getByText('other-resume.pdf')).toBeInTheDocument())
    expect(screen.queryByText('resume.pdf')).not.toBeInTheDocument()

    // remove
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    await waitFor(() => expect(screen.queryByText('other-resume.pdf')).not.toBeInTheDocument())
  })

  test('submits to /api/careers/apply with the real file; success only after ok', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }))
    render(<JobApplicationForm positions={positions} initialPosition="Analyst I" />)

    fillScalars()
    fireEvent.change(screen.getByLabelText(/Resume Upload/), { target: { files: [pdfFile()] } })
    await waitFor(() => expect(screen.getByText('resume.pdf')).toBeInTheDocument())
    fireEvent.click(screen.getByRole('button', { name: 'Submit Application' }))

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Application submitted' })).toBeInTheDocument()
    )

    const [url, init] = fetchSpy.mock.calls[0]!
    expect(url).toBe('/api/careers/apply')
    const body = (init as RequestInit).body as FormData
    expect(body.get('fullName')).toBe('Ada Lovelace')
    expect(body.get('email')).toBe('ada@example.com')
    expect(body.get('resume')).toBeInstanceOf(File)
    expect((body.get('resume') as File).name).toBe('resume.pdf')
  })

  test('shows a safe error on failed submission; no success shown', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: false, error: 'nope' }), { status: 500 })
    )
    render(<JobApplicationForm positions={positions} initialPosition="Analyst I" />)

    fillScalars()
    fireEvent.change(screen.getByLabelText(/Resume Upload/), { target: { files: [pdfFile()] } })
    await waitFor(() => expect(screen.getByText('resume.pdf')).toBeInTheDocument())
    fireEvent.click(screen.getByRole('button', { name: 'Submit Application' }))

    await waitFor(() =>
      expect(screen.getByText(/couldn't submit your application/i)).toBeInTheDocument()
    )
    expect(screen.queryByRole('heading', { name: 'Application submitted' })).not.toBeInTheDocument()
  })
})
