'use client'

import Link from 'next/link'
import { useId, useMemo, useState } from 'react'
import type { JobPosition } from '@/features/careers/data/positions'
import { JobCard } from '@/features/careers/components/JobCard'

const MIN_POSITIONS_FOR_FILTERS = 3
const ALL_DEPARTMENTS = '__all__'

export function CareersCatalog({ positions }: { positions: JobPosition[] }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(ALL_DEPARTMENTS)
  const searchId = useId()
  const categoryId = useId()

  const categories = useMemo(
    () =>
      Array.from(new Set(positions.map((position) => position.category))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [positions]
  )

  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return positions.filter((position) => {
      const matchesCategory = category === ALL_DEPARTMENTS || position.category === category
      const matchesQuery =
        !normalizedQuery ||
        position.title.toLowerCase().includes(normalizedQuery) ||
        position.category.toLowerCase().includes(normalizedQuery)

      return matchesCategory && matchesQuery
    })
  }, [category, positions, query])

  if (positions.length === 0) {
    return (
      <div className="rounded-2xl border border-border/70 bg-card/70 p-6 sm:p-8">
        <h3 className="text-xl font-semibold tracking-tight">No current openings</h3>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
          We are not currently advertising any open positions. You may still submit your resume
          through our contact form for consideration for future opportunities.
        </p>
        <Link
          href="/contact?type=resume"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-background/70 px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary/30 hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Submit Your Resume
        </Link>
      </div>
    )
  }

  const showFilters = positions.length >= MIN_POSITIONS_FOR_FILTERS

  return (
    <div>
      {showFilters && (
        <div className="mb-6 grid gap-4 rounded-2xl border border-border/70 bg-card/70 p-4 sm:grid-cols-[1fr_16rem] sm:p-5">
          <div>
            <label htmlFor={searchId} className="text-sm font-medium">
              Search job title or category
            </label>
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="mt-2 min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              placeholder="Search positions"
            />
          </div>
          <div>
            <label htmlFor={categoryId} className="text-sm font-medium">
              Department
            </label>
            <select
              id={categoryId}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="mt-2 min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value={ALL_DEPARTMENTS}>All Departments</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <p className="mb-4 text-sm text-muted-foreground" aria-live="polite" aria-atomic="true">
        {results.length} {results.length === 1 ? 'position' : 'positions'}
        {showFilters ? ' matching your search' : ''}
      </p>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-border/70 bg-card/70 p-6 sm:p-8">
          <h3 className="text-xl font-semibold tracking-tight">No matching positions</h3>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            Try another search or choose All Departments.
          </p>
        </div>
      ) : (
        <ul className="grid gap-4" data-reveal-group="">
          {results.map((position) => (
            <li key={position.id} data-reveal="">
              <JobCard position={position} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
