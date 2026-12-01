import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SERVICES } from '@/lib/services'

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Acquisition support, medical professional services, human resources, information technology, and program management for government contractors.',
  alternates: { canonical: '/services' },
}

export default function ServicesPage() {
  return (
    <section className="section-pad" aria-labelledby="services-title">
      <div className="container-page">
        <Badge variant="outline" className="mb-5 rounded-full px-3 py-1 text-xs font-medium">
          Our services
        </Badge>
        <h1
          id="services-title"
          className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl"
        >
          Specialized services for specialized needs.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">
          Our expert team works closely with businesses to optimize people, processes, and
          performance—ensuring that your company is well-positioned for growth and success.
        </p>

        <ul className="mt-10 border-y border-border">
          {SERVICES.map((service, index) => (
            <li key={service.slug} className="border-b border-border last:border-b-0">
              <Link
                href={`/services/${service.slug}`}
                className="grid gap-2 py-6 sm:grid-cols-[3.5rem_1fr_auto] sm:items-start sm:gap-6"
              >
                <span className="text-sm font-medium text-muted-foreground">0{index + 1}</span>
                <span>
                  <span className="block text-lg font-semibold tracking-tight">
                    {service.title}
                  </span>
                  <span className="mt-1.5 block max-w-3xl text-sm leading-6 text-muted-foreground">
                    {service.blurb}
                  </span>
                </span>
                <ArrowRight className="hidden size-4 text-primary sm:block" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-8">
          <Button asChild className="h-10 px-4">
            <Link href="/contact" prefetch={false}>
              Contact us
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
