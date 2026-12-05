import Link from 'next/link'
import { Button } from '@/components/ui/button'

export function CareersCta() {
  return (
    <section className="section-pad border-t border-border/70" aria-labelledby="careers-cta-title">
      <div className="container-page">
        <div
          data-reveal=""
          className="glass-panel-strong rounded-3xl px-6 py-10 sm:px-9 sm:py-12 lg:flex lg:items-center lg:justify-between lg:gap-10"
        >
          <div className="max-w-2xl">
            <h2
              id="careers-cta-title"
              className="text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Ready to Take the Next Step?
            </h2>
            <div aria-hidden="true" className="gold-rule mt-5" />
            <p className="mt-5 text-base leading-7 text-muted-foreground">
              Submit your resume and let our team consider your qualifications for current or future
              opportunities.
            </p>
          </div>
          <Button asChild className="mt-6 h-11 shrink-0 rounded-full px-6 lg:mt-0">
            <Link href="/contact?type=resume" prefetch={false}>
              Submit Your Resume
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
