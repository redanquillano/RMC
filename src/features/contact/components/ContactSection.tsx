import Link from 'next/link'
import type { ReactNode } from 'react'
import { ExternalLink, Phone, Upload } from 'lucide-react'
import { CONTACT_COPY } from '@/features/marketing/content'
import { SITE } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'

type ContactSectionProps = {
  id?: string
  headingAs?: 'h1' | 'h2'
  page?: boolean
  form: ReactNode
}

export function ContactSection({ id, headingAs = 'h2', page = false, form }: ContactSectionProps) {
  const Heading = headingAs

  return (
    <section
      id={id}
      className={cn('section-pad', page && 'pt-10 sm:pt-14')}
      aria-labelledby="contact-title"
    >
      <div className="container-page grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
        <div className="max-w-xl">
          <Badge variant="outline" className="mb-4 rounded-full px-3 py-1 text-xs font-medium">
            {CONTACT_COPY.eyebrow}
          </Badge>
          <Heading
            id="contact-title"
            className={cn(
              'text-3xl font-semibold tracking-tight sm:text-4xl',
              page && 'sm:text-5xl'
            )}
          >
            {CONTACT_COPY.heading}
          </Heading>
          <p className="mt-4 text-base leading-7 text-muted-foreground">{CONTACT_COPY.intro}</p>

          <div className="mt-7 space-y-4">
            <a
              href={SITE.phoneHref}
              className="inline-flex items-center gap-2 text-base font-medium text-foreground underline-offset-4 hover:underline"
            >
              <Phone className="size-4 text-primary" aria-hidden="true" />
              {SITE.phone}
            </a>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              {SITE.socialLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-foreground underline-offset-4 hover:underline"
                >
                  {link.label}
                  <ExternalLink className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ))}
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-border bg-muted/40 p-5">
            <div className="flex gap-3">
              <Upload className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-sm leading-6 text-muted-foreground">{CONTACT_COPY.resumeNote}</p>
            </div>
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            Prefer to browse first?{' '}
            <Link
              href="/services"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Explore our services
            </Link>
            .
          </p>
        </div>

        <Card className="h-fit border border-border shadow-none ring-0 [--card-spacing:1.5rem]">
          <div className="px-6">{form}</div>
        </Card>
      </div>
    </section>
  )
}
