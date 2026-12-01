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
})
