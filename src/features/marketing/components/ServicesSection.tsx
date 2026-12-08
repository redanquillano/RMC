import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  FileCheck2,
  GraduationCap,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { SERVICES } from '@/lib/services'
import { SERVICES_INTRO } from '@/features/marketing/content'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

const SERVICE_ICONS: Record<string, LucideIcon> = {
  'acquisition-support': FileCheck2,
  'medical-professional-services': Stethoscope,
  'human-resources': Users,
  'information-technology': ShieldCheck,
  'program-management': LayoutDashboard,
  'curriculum-development-and-training': GraduationCap,
  'custodial-services': Sparkles,
}

export function ServicesSection() {
  return (
    <section
      id="services"
      className="section-pad border-b border-border/70"
      aria-labelledby="services-title"
    >
      <div className="container-page">
        <div className="max-w-2xl" data-reveal="">
          <Badge variant="outline" className="mb-4 rounded-full px-3 py-1 text-xs font-medium">
            {SERVICES_INTRO.eyebrow}
          </Badge>
          <h2 id="services-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {SERVICES_INTRO.heading}
          </h2>
          <div aria-hidden="true" className="gold-rule mt-5" />
          <p className="mt-5 text-base leading-7 text-muted-foreground">{SERVICES_INTRO.body}</p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-6" data-reveal-group="">
          {SERVICES.map((service, index) => {
            const Icon = SERVICE_ICONS[service.slug] ?? FileCheck2
            const featured = index < 2
            const wide = index >= SERVICES.length - 2

            return (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                data-reveal=""
                className={cn(
                  'group card-interactive overflow-hidden rounded-2xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                  featured
                    ? 'relative flex min-h-[20rem] flex-col justify-end border border-white/10 bg-[#191813] p-6 text-white shadow-[0_26px_70px_-42px_rgba(25,24,19,0.75)] hover:border-white/25 hover:shadow-[0_34px_90px_-40px_rgba(25,24,19,0.85)] lg:col-span-3'
                    : cn(
                        'glass-panel flex h-full flex-col hover:border-primary/30',
                        wide ? 'lg:col-span-3' : 'lg:col-span-2'
                      )
                )}
              >
                {featured ? (
                  <>
                    <Image
                      src={service.image.src}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 100vw, 36rem"
                      className="card-media object-cover"
                    />
                    <div aria-hidden="true" className="photo-scrim" />
                    <div className="relative">
                      <span className="inline-flex size-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <h3 className="mt-5 max-w-md text-xl leading-snug font-semibold tracking-tight text-white">
                        {service.title}
                      </h3>
                      <p className="mt-2 max-w-md text-sm leading-6 text-white/80">
                        {service.blurb}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-white">
                        Explore {service.navLabel}
                        <ArrowRight
                          className="size-3.5 text-champagne"
                          aria-hidden="true"
                          data-arrow
                        />
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="relative aspect-[16/9] overflow-hidden">
                      <Image
                        src={service.image.src}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 23rem"
                        className="card-media object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#12110d]/25 to-transparent"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <span className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-primary ring-1 ring-primary/20">
                        <Icon className="size-4.5" aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 text-lg leading-snug font-semibold tracking-tight">
                        {service.title}
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                        {service.blurb}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                        Explore {service.navLabel}
                        <ArrowRight
                          className="size-3.5 text-primary"
                          aria-hidden="true"
                          data-arrow
                        />
                      </span>
                    </div>
                  </>
                )}
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
