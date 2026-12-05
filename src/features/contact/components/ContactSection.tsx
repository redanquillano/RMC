import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { ExternalLink, Phone, Upload } from 'lucide-react'
import { CONTACT_COPY } from '@/features/marketing/content'
import { SITE } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

type ContactSectionProps = {
  id?: string
  headingAs?: 'h1' | 'h2'
  page?: boolean
  resume?: boolean
  form: ReactNode
}

export function ContactSection({
  id,
  headingAs = 'h2',
  page = false,
  resume = false,
  form,
}: ContactSectionProps) {
  const Heading = headingAs

  return (
    <section
      id={id}
      className={cn('section-pad', page && 'pt-10 sm:pt-14')}
      aria-labelledby="contact-title"
    >
      <div
        className="container-page grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14"
        data-reveal-group={page ? undefined : ''}
      >
        <div data-reveal={page ? undefined : ''} className={cn('max-w-xl', page && 'motion-enter')}>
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
          <div aria-hidden="true" className="gold-rule mt-5" />
          <p className="mt-5 text-base leading-7 text-muted-foreground">
            {resume
              ? 'Submit your resume for consideration for current or future opportunities.'
              : CONTACT_COPY.intro}
          </p>

          <div className="mt-7 space-y-4">
            <a
              href={SITE.phoneHref}
              className="inline-flex items-center gap-2 rounded-sm text-base font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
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
                  className="inline-flex items-center gap-1.5 rounded-sm font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {link.label}
                  <ExternalLink className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ))}
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-border/70 bg-card/70 p-5">
            <div className="flex gap-3">
              <Upload className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-sm leading-6 text-muted-foreground">{CONTACT_COPY.resumeNote}</p>
            </div>
          </div>

          <figure className="relative mt-8 overflow-hidden rounded-2xl border border-white/70 bg-muted shadow-[0_24px_70px_-42px_rgba(25,24,19,0.55)]">
            <div className="relative aspect-[16/10]">
              <Image
                src="/images/contact-consultation-handshake.jpg"
                alt="Two professionals shaking hands during a consultation meeting."
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
                loading={page ? 'eager' : 'lazy'}
              />
            </div>
          </figure>

          <p className="mt-6 text-sm text-muted-foreground">
            Prefer to browse first?{' '}
            <Link
              href="/services"
              className="rounded-sm font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              Explore our services
            </Link>
            .
          </p>
        </div>

        <div
          data-reveal={page ? undefined : ''}
          className={cn(
            'glass-panel-strong h-fit rounded-2xl p-6',
            page && 'motion-enter motion-enter-delay-1'
          )}
        >
          {form}
        </div>
      </div>
    </section>
  )
}
