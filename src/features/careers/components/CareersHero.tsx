import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export function CareersHero() {
  return (
    <section
      className="relative overflow-hidden border-b border-border/70"
      aria-labelledby="careers-title"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_16%,rgba(216,195,154,0.24),transparent_30%),radial-gradient(circle_at_88%_8%,rgba(31,58,95,0.06),transparent_34%)]"
      />
      <div className="container-page relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.8fr] lg:gap-14 lg:py-24">
        <div className="motion-enter max-w-2xl">
          <Badge
            variant="outline"
            className="mb-5 rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.16em]"
          >
            CAREERS
          </Badge>
          <h1
            id="careers-title"
            className="max-w-4xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl"
          >
            Build Your Career with ROKU Management Consulting
          </h1>
          <div aria-hidden="true" className="gold-rule mt-6" />
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            Explore opportunities to contribute your skills and experience to meaningful government
            and public-sector missions.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild className="h-11 rounded-full px-6">
              <Link href="#positions">
                Explore Open Positions
                <ArrowRight className="size-4" aria-hidden="true" data-arrow />
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-11 rounded-full px-6">
              <Link href="/contact?type=resume" prefetch={false}>
                Submit Your Resume
              </Link>
            </Button>
          </div>
        </div>

        <figure className="motion-enter motion-enter-delay-1 relative mx-auto w-full max-w-lg overflow-hidden rounded-[1.75rem] border border-white/70 bg-muted shadow-[0_30px_90px_-45px_rgba(25,24,19,0.6)] lg:mx-0 lg:justify-self-end">
          <div className="relative aspect-[4/3]">
            <Image
              src="/images/careers-team-collaboration.jpg"
              alt="Colleagues collaborating around a table in a bright office."
              fill
              sizes="(max-width: 1024px) 100vw, 32rem"
              className="object-cover"
              preload
            />
          </div>
        </figure>
      </div>
    </section>
  )
}
