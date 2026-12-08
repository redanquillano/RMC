import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import HomePage from './page'

test('renders the home hero, services, and contact section', () => {
  render(<HomePage />)

  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Innovative Solutions for Government Contractors',
    })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('heading', { name: 'Acquisition/Grants and Agreements Support' })
  ).toBeInTheDocument()
  expect(
    screen.getByRole('heading', {
      name: 'Ready to build your business and win your next federal contract?',
    })
  ).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Explore our services' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Why choose RMC?' })).toBeInTheDocument()
  expect(
    screen.getByAltText('Colleagues collaborating around a table in a bright modern office.')
  ).toBeInTheDocument()
  expect(
    screen.getByAltText('Two consultants reviewing performance charts during a planning session.')
  ).toBeInTheDocument()
  expect(
    screen.getByAltText('Two professionals shaking hands after a consulting meeting.')
  ).toBeInTheDocument()
  expect(
    screen.getByAltText('A presenter leading a professional training session for seated attendees.')
  ).toBeInTheDocument()
  expect(
    screen.getByAltText(
      'Three professionals reviewing charts, documents, and a laptop at a planning table.'
    )
  ).toBeInTheDocument()
  expect(
    screen.queryByText('Service-Disabled Veteran-Owned · SBA 8(a) Certified')
  ).not.toBeInTheDocument()
})
