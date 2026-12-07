import type { JobPosition } from '@/features/careers/data/positions'
import type { JobDescription } from '@/features/careers/data/jobDescriptions'
import { CareersCatalog } from '@/features/careers/components/CareersCatalog'
import { JobDescriptionCard } from '@/features/careers/components/JobDescriptionCard'

/**
 * Single available-positions section: openings and job-description PDFs are one
 * listing under "Available Positions"; there is no separate "Job Descriptions"
 * section.
 */
export function AvailablePositions({
  positions,
  items,
}: {
  positions: JobPosition[]
  items: JobDescription[]
}) {
  return (
    <section
      id="positions"
      className="section-pad border-t border-border/70"
      aria-labelledby="positions-title"
    >
      <div className="container-page">
        <div className="max-w-3xl" data-reveal="">
          <h2 id="positions-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Available Positions
          </h2>
          <div aria-hidden="true" className="gold-rule mt-5" />
          <p className="mt-5 text-base leading-7 text-muted-foreground">
            Browse available positions at ROKU Management Consulting. View a role&apos;s job
            description and apply below. The reference job-description PDFs are not a confirmation
            that a position is currently open; applications require a listed opening.
          </p>
        </div>

        {positions.length > 0 && (
          <div className="mt-8">
            <CareersCatalog positions={positions} />
          </div>
        )}

        {items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-border/70 bg-card/70 p-6 sm:p-8">
            <p className="text-base leading-7 text-muted-foreground">No available positions.</p>
          </div>
        ) : (
          <ul
            className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            data-reveal-group=""
            aria-label={`${items.length} available positions`}
          >
            {items.map((item) => (
              <li key={item.slug} className="h-full">
                <JobDescriptionCard item={item} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
