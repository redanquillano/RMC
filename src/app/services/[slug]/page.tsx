import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CtaSection } from '@/features/marketing/components/CtaSection'
import { getService, SERVICES } from '@/lib/services'

type ServicePageProps = {
  params: Promise<{ slug: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return SERVICES.map((service) => ({ slug: service.slug }))
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params
  const service = getService(slug)
  if (!service) return { title: 'Service not found' }

  return {
    title: service.title,
    description: service.description,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: {
      type: 'website',
      title: `${service.title} | Roku Management Consulting`,
      description: service.description,
      url: `/services/${service.slug}`,
      images: ['/opengraph-image'],
    },
  }
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params
  const service = getService(slug)
  if (!service) notFound()

  return (
    <>
      <article>
        <section
          className="relative overflow-hidden border-b border-border/70 section-pad"
          aria-labelledby="service-title"
        >
          <div className="container-page grid items-start gap-10 lg:grid-cols-[1fr_0.85fr] lg:gap-14">
            <div className="motion-enter max-w-2xl">
              <Badge variant="outline" className="mb-5 rounded-full px-3 py-1 text-xs font-medium">
                Services
              </Badge>
              <h1 id="service-title" className="text-4xl font-semibold tracking-tight sm:text-5xl">
                {service.title}
              </h1>
              <div aria-hidden="true" className="gold-rule mt-5" />
              <p className="mt-5 text-base leading-7 text-muted-foreground">{service.intro}</p>
              <p className="mt-8">
                <Button asChild variant="outline" className="h-10 rounded-full px-5">
                  <Link href="/services" prefetch={false}>
                    All services
                  </Link>
                </Button>
              </p>
            </div>

            <figure className="motion-enter motion-enter-delay-1 relative mx-auto w-full max-w-md overflow-hidden rounded-[1.5rem] border border-white/70 bg-muted shadow-[0_26px_80px_-42px_rgba(25,24,19,0.6)] lg:mx-0 lg:justify-self-end">
              <div className="relative aspect-[4/3]">
                <Image
                  src={service.image.src}
                  alt={service.image.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </figure>
          </div>
        </section>

        <section className="section-pad" aria-labelledby="service-details-title">
          <div className="container-page max-w-3xl">
            <h2 id="service-details-title" className="sr-only">
              {service.title} details
            </h2>

            {service.sections.map((section, index) => {
              const headingId = `service-section-${index}`
              return (
                <section
                  key={section.heading}
                  className="mt-12 first:mt-0"
                  aria-labelledby={headingId}
                >
                  <h2 id={headingId} className="text-2xl font-semibold tracking-tight sm:text-3xl">
                    {section.heading}
                  </h2>
                  {section.intro && (
                    <p className="mt-4 text-base leading-7 text-muted-foreground">
                      {section.intro}
                    </p>
                  )}
                  {section.items.length > 0 && (
                    <ul className="mt-6 list-disc space-y-3 pl-5 text-base leading-7 marker:text-primary">
                      {section.items.map((item) => (
                        <li key={item.title}>
                          <strong className="font-semibold text-foreground">{item.title}:</strong>{' '}
                          <span className="text-muted-foreground">{item.body}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )
            })}

            {service.closing && (
              <p className="mt-10 text-base leading-7 text-muted-foreground">{service.closing}</p>
            )}
          </div>
        </section>
      </article>

      <CtaSection />
    </>
  )
}
