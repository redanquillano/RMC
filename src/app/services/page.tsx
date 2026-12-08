import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SERVICES } from '@/lib/services'

const servicesDescription =
  'RMC provides acquisition and grants support, medical professional services, human resource generalist support, IT, program management, curriculum development and training, and custodial services for public and private sector organizations.'

export const metadata: Metadata = {
  title: 'Services',
  description: servicesDescription,
  alternates: { canonical: '/services' },
  openGraph: {
    type: 'website',
    title: 'Services | Roku Management Consulting',
    description: servicesDescription,
    url: '/services',
    images: ['/opengraph-image'],
  },
}

export default function ServicesPage() {
  return (
    <>
      <section
        className="relative overflow-hidden border-b border-border/70"
        aria-labelledby="services-title"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_16%,rgba(216,195,154,0.28),transparent_30%),radial-gradient(circle_at_88%_6%,rgba(31,58,95,0.07),transparent_34%)]"
        />

        <div className="container-page relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.8fr] lg:gap-14 lg:py-24">
          <div className="motion-enter max-w-2xl">
            <Badge variant="outline" className="mb-5 rounded-full px-3 py-1 text-xs font-medium">
              Our services
            </Badge>
            <h1
              id="services-title"
              className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl"
            >
              Professional Services You Can Trust
            </h1>
            <div aria-hidden="true" className="gold-rule mt-5" />
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">
              We pair deep expertise with a pledge to results, helping public and private sector
              organizations achieve their mission and reach their full potential. Our capabilities
              span acquisition and grants support, medical professional services, human resource
              generalist support, information technology, program management, curriculum development
              and training, and custodial services.
            </p>
          </div>

          <figure className="motion-enter motion-enter-delay-1 relative mx-auto w-full max-w-md overflow-hidden rounded-[1.75rem] border border-white/70 bg-muted shadow-[0_30px_90px_-45px_rgba(25,24,19,0.6)] lg:mx-0 lg:justify-self-end">
            <div className="relative aspect-[4/5]">
              <Image
                src="/images/services-header-team.jpg"
                alt="Two professionals reviewing a document together."
                fill
                sizes="(max-width: 1024px) 100vw, 36vw"
                className="object-cover"
                preload
              />
            </div>
          </figure>
        </div>
      </section>

      <section className="section-pad" aria-labelledby="service-areas-title">
        <div className="container-page">
          <h2 id="service-areas-title" className="sr-only">
            Service areas
          </h2>

          <ul className="grid gap-4" data-reveal-group="">
            {SERVICES.map((service, index) => (
              <li key={service.slug}>
                <Link
                  href={`/services/${service.slug}`}
                  data-reveal=""
                  className="group card-interactive grid gap-5 rounded-2xl border border-border/70 bg-card/60 p-4 hover:border-primary/30 hover:bg-card hover:shadow-[0_18px_50px_-36px_rgba(25,24,19,0.55)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:grid-cols-[11rem_1fr_auto] sm:items-center sm:p-5"
                >
                  <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-muted sm:aspect-[4/3]">
                    <Image
                      src={service.image.src}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, 11rem"
                      className="card-media object-cover"
                    />
                  </div>

                  <div>
                    <span
                      aria-hidden="true"
                      className="text-xs font-semibold tracking-[0.16em] text-primary uppercase"
                    >
                      0{index + 1}
                    </span>
                    <h3 className="mt-1.5 text-lg font-semibold tracking-tight sm:text-xl">
                      {service.title}
                    </h3>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                      {service.blurb}
                    </p>
                  </div>

                  <span className="hidden size-10 items-center justify-center rounded-full border border-border bg-background/70 text-primary transition-colors group-hover:border-primary/40 group-hover:bg-accent sm:inline-flex">
                    <ArrowRight className="size-4" aria-hidden="true" data-arrow />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <Button asChild className="h-10 rounded-full px-5">
              <Link href="/contact" prefetch={false}>
                Contact us
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
