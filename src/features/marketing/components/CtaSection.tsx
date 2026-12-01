import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { HOME_CTA } from '@/features/marketing/content'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export function CtaSection() {
  return (
    <section className="border-b border-border bg-secondary" aria-labelledby="cta-title">
      <div className="container-page flex flex-col items-start gap-6 py-14 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <Badge
            variant="outline"
            className="mb-4 rounded-full border-secondary-foreground/25 px-3 py-1 text-xs font-medium text-secondary-foreground"
          >
            {HOME_CTA.eyebrow}
          </Badge>
          <h2
            id="cta-title"
            className="text-3xl font-semibold tracking-tight text-secondary-foreground sm:text-4xl"
          >
            {HOME_CTA.heading}
          </h2>
          <p className="mt-3 text-base leading-7 text-secondary-foreground/75">{HOME_CTA.body}</p>
        </div>
        <Button asChild className="h-11 shrink-0 px-5">
          <Link href={HOME_CTA.cta.href} prefetch={false}>
            {HOME_CTA.cta.label}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  )
}
