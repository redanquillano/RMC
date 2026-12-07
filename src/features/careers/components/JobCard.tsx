import Link from 'next/link'
import { ArrowRight, ExternalLink, FileText, MapPin } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { JobPosition } from '@/features/careers/data/positions'

export function JobCard({ position }: { position: JobPosition }) {
  // Position-specific Apply Now → dedicated Careers application form, preselecting
  // this approved opening. The selection is only a convenience; the server
  // re-validates the chosen position on submission.
  const applyHref = `/careers?position=${encodeURIComponent(position.title)}#apply`

  return (
    <article className="card-interactive flex h-full flex-col rounded-2xl border border-border/70 bg-card/70 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            {position.category}
          </p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight">{position.title}</h3>
        </div>
        <Badge variant="outline" className="rounded-full border-primary/25 bg-accent px-3 py-1">
          Open
        </Badge>
      </div>

      {(position.location || position.employmentType) && (
        <dl className="mt-4 grid gap-2 text-sm text-muted-foreground">
          {position.location && (
            <div className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <dt className="sr-only">Location</dt>
              <dd>{position.location}</dd>
            </div>
          )}
          {position.employmentType && (
            <div className="flex items-center gap-2">
              <span className="size-4 shrink-0" aria-hidden="true" />
              <dt className="sr-only">Employment type</dt>
              <dd>{position.employmentType}</dd>
            </div>
          )}
        </dl>
      )}

      {position.summary && (
        <p className="mt-4 flex-1 text-sm leading-6 text-muted-foreground">{position.summary}</p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        {position.descriptionFile && (
          <a
            href={position.descriptionFile}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-background/70 px-4 py-2 text-sm font-medium text-foreground transition-[color,border-color,background-color,transform] duration-200 ease-out hover:border-primary/30 hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transform-none"
            aria-label={`View job description for ${position.title} (PDF, opens in a new tab)`}
          >
            <FileText className="size-4 text-primary" aria-hidden="true" />
            View Job Description
            <ExternalLink className="size-3.5 text-muted-foreground" aria-hidden="true" />
          </a>
        )}

        <Button asChild className="min-h-11 w-full rounded-lg px-4 sm:w-auto">
          <Link href={applyHref} prefetch={false} aria-label={`Apply Now for ${position.title}`}>
            Apply Now
            <ArrowRight className="size-4" aria-hidden="true" data-arrow />
          </Link>
        </Button>
      </div>
    </article>
  )
}
