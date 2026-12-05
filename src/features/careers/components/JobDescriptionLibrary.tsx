import type { JobDescription } from '@/features/careers/data/jobDescriptions'
import { JobDescriptionCard } from '@/features/careers/components/JobDescriptionCard'

/**
 * Library of real job-description PDFs. These are reference documents, NOT a
 * list of confirmed-current openings (those live in `AvailablePositions`).
 */
export function JobDescriptionLibrary({ items }: { items: JobDescription[] }) {
  return (
    <section
      id="job-descriptions"
      className="section-pad border-t border-border/70"
      aria-labelledby="job-descriptions-title"
    >
      <div className="container-page">
        <div className="max-w-3xl" data-reveal="">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Resources
          </p>
          <h2
            id="job-descriptions-title"
            className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            Job Descriptions
          </h2>
          <div aria-hidden="true" className="gold-rule mt-5" />
          <p className="mt-5 text-base leading-7 text-muted-foreground">
            Browse our library of {items.length} job-description PDFs to see what each role entails.
            These are reference documents, not a confirmation that a position is currently open —
            current openings appear under Available Positions. Submit your resume anytime for
            consideration.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-border/70 bg-card/70 p-6 sm:p-8">
            <p className="text-base leading-7 text-muted-foreground">
              No job descriptions available.
            </p>
          </div>
        ) : (
          <ul
            className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            data-reveal-group=""
            aria-label={`${items.length} job descriptions`}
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
