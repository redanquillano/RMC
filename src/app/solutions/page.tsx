import type { Metadata } from 'next'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SITE, SITE_URL } from '@/lib/site'
import { SOLUTIONS_PAGE } from './content'

const title = 'Solutions That Deliver Results | Roku Management Consulting'
const description =
  'We bring deep expertise and a strong focus on results to help government and commercial organizations solve real operational problems.'

export const metadata: Metadata = {
  title: 'Solutions That Deliver Results',
  description,
  alternates: { canonical: '/solutions' },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title,
    description,
    url: `${SITE_URL}/solutions`,
    images: ['/opengraph-image'],
  },
}

const linkClass =
  'rounded-sm font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50'

export default function SolutionsPage() {
  return (
    <>
      <section
        className="relative overflow-hidden border-b border-border/70 section-pad"
        aria-labelledby="solutions-title"
      >
        <div className="container-page max-w-2xl motion-enter">
          <Badge variant="outline" className="mb-5 rounded-full px-3 py-1 text-xs font-medium">
            Solutions
          </Badge>
          <h1 id="solutions-title" className="text-4xl font-semibold tracking-tight sm:text-5xl">
            {SOLUTIONS_PAGE.title}
          </h1>
          <div aria-hidden="true" className="gold-rule mt-5" />
          <p className="mt-5 text-base leading-7 text-muted-foreground">{SOLUTIONS_PAGE.intro}</p>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Learn more{' '}
            <Link href="/about" prefetch={false} className={linkClass}>
              about Roku Management Consulting
            </Link>
            , or explore{' '}
            <Link href="/services" prefetch={false} className={linkClass}>
              all of our services
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="section-pad" aria-labelledby="solutions-areas-title">
        <div className="container-page">
          <h2 id="solutions-areas-title" className="sr-only">
            Solutions
          </h2>

          <div className="grid gap-4 sm:grid-cols-2" data-reveal-group="">
            {SOLUTIONS_PAGE.solutions.map((solution, index) => {
              const headingId = `solution-${index}-title`
              return (
                <section
                  key={solution.heading}
                  data-reveal=""
                  className="card-interactive rounded-2xl border border-border/70 bg-card/60 p-5 hover:border-primary/30 hover:bg-card hover:shadow-[0_18px_50px_-36px_rgba(25,24,19,0.55)] sm:p-6"
                  aria-labelledby={headingId}
                >
                  <h3 id={headingId} className="text-lg font-semibold tracking-tight sm:text-xl">
                    {solution.heading}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                    {solution.body}
                  </p>
                  <p className="mt-4 text-sm leading-6 text-muted-foreground">
                    Related services:{' '}
                    {solution.relatedServices.map((service, serviceIndex) => (
                      <span key={service.slug}>
                        {serviceIndex > 0 && ', '}
                        <Link
                          href={`/services/${service.slug}`}
                          prefetch={false}
                          className={linkClass}
                        >
                          {service.name}
                        </Link>
                      </span>
                    ))}
                    .
                  </p>
                </section>
              )
            })}
          </div>
        </div>
      </section>

      <section
        className="section-pad border-t border-border/70"
        aria-labelledby="solutions-closing-title"
      >
        <div className="container-page max-w-2xl" data-reveal="">
          <h2
            id="solutions-closing-title"
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            {SOLUTIONS_PAGE.closing.heading}
          </h2>
          <div aria-hidden="true" className="gold-rule mt-5" />
          <p className="mt-5 text-base leading-7 text-muted-foreground">
            {SOLUTIONS_PAGE.closing.body}
          </p>
          <p className="mt-8">
            <Button asChild className="h-10 rounded-full px-5">
              <Link href="/contact" prefetch={false}>
                Contact Us
              </Link>
            </Button>
          </p>
        </div>
      </section>
    </>
  )
}
