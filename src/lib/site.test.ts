import { describe, expect, test } from 'vitest'
import { NAV_ITEMS } from './site'

describe('primary navigation', () => {
  test('includes every approved top-level destination in order', () => {
    expect(NAV_ITEMS.map((item) => item.href)).toEqual([
      '/about',
      '/services',
      '/solutions',
      '/careers',
      '/partnerships',
      '/contact',
    ])
  })
})
