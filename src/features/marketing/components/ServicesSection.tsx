import Link from 'next/link'
import {
  ArrowRight,
  FileCheck2,
  LayoutDashboard,
  ShieldCheck,
  Stethoscope,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { SERVICES } from '@/lib/services'
import { SERVICES_INTRO } from '@/features/marketing/content'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

const SERVICE_ICONS: Record<string, LucideIcon> = {
  'acquisition-support': FileCheck2,
  'medical-professional-services': Stethoscope,
  'human-resources': Users,
  'information-technology': ShieldCheck,
  'program-management': LayoutDashboard,
}

export function ServicesSection() {
  return (
    <section
      id="services"
      className="section-pad border-b border-border"
      aria-labelledby="services-title"
    >
      <div className="container-page">
        <div className="max-w-2xl">
          <Badge variant="outline" className="mb-4 rounded-full px-3 py-1 text-xs font-medium">
            {SERVICES_INTRO.eyebrow}
          </Badge>
          <h2 id="services-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {SERVICES_INTRO.heading}
          </h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">{SERVICES_INTRO.body}</p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {SERVICES.map((service, index) => {
            const Icon = SERVICE_ICONS[service.slug] ?? FileCheck2
            const wide = index < 2

            return (
              <Card
                key={service.slug}
                className={`flex h-full flex-col border border-border shadow-none ring-0 [--card-spacing:1.5rem] ${
                  wide ? 'lg:col-span-3' : 'lg:col-span-2'
                }`}
              >
                <CardHeader className="gap-4">
                  <span className="inline-flex size-10 items-center justify-center rounded-lg bg-accent text-primary ring-1 ring-primary/20">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-lg leading-snug font-semibold tracking-tight">
                    {service.title}
                  </h3>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col">
                  <p className="text-sm leading-6 text-muted-foreground">{service.blurb}</p>
                  <Link
                    href={`/services/${service.slug}`}
                    className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    Explore {service.navLabel}
                    <ArrowRight className="size-3.5 text-primary" aria-hidden="true" />
                  </Link>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
