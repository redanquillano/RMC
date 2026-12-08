import Link from 'next/link'
import { ArrowRight, Download, FileText } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { JobDescription } from '@/features/careers/data/jobDescriptions'

export function JobDescriptionCard({ item }: { item: JobDescription }) {
  // Apply Now preselects this card's position (by stable slug ID) in the
  // dedicated Careers application form; the page validates the ID against
  // the shared application-position source before preselecting.
  const applyHref = `/careers?positionId=${encodeURIComponent(item.slug)}#apply`

  return (
    <article className="card-interactive flex h-full flex-col rounded-2xl border border-border/70 bg-card/70 p-5 sm:p-6">
      <div className="min-w-0">
        <Badge variant="outline" className="rounded-full border-primary/25 bg-accent px-3 py-1">
          <FileText className="size-3.5 text-primary" aria-hidden="true" />
          PDF
        </Badge>
        <h3 className="mt-3 text-lg font-semibold tracking-tight sm:text-xl">{item.title}</h3>
        <p className="mt-1 truncate text-xs text-muted-foreground">{item.fileName}</p>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:mt-auto sm:flex-row sm:items-center">
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background/70 px-4 py-2 text-sm font-medium text-foreground transition-[color,border-color,background-color,transform] duration-200 ease-out hover:border-primary/30 hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transform-none sm:w-auto"
          aria-label={`View job description for ${item.title} (PDF, opens in a new tab)`}
        >
          <FileText className="size-4 text-primary" aria-hidden="true" />
          View Job Description
          <Download className="size-3.5 text-muted-foreground" aria-hidden="true" />
        </a>

        <Button asChild variant="outline" className="min-h-11 w-full rounded-lg px-4 sm:w-auto">
          <Link href={applyHref} prefetch={false} aria-label={`Apply Now for ${item.title}`}>
            Apply Now
            <ArrowRight className="size-4" aria-hidden="true" data-arrow />
          </Link>
        </Button>
      </div>
    </article>
  )
}
