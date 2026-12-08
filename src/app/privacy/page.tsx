import type { Metadata } from 'next'
import Link from 'next/link'
import { Check, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { SITE } from '@/lib/site'
import { PRIVACY } from './content'

const description =
  'How Roku Management Consulting collects, uses, shares, and protects information submitted through this website, including contact form data and attachments.'

export const metadata: Metadata = {
  title: 'Privacy Statement',
  description,
  alternates: { canonical: '/privacy' },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title: `Privacy Statement | ${SITE.name}`,
    description,
    url: `${SITE.url}/privacy`,
    images: ['/opengraph-image'],
  },
}

const AT_A_GLANCE = [
  'We do not sell personal information.',
  'No advertising or analytics cookies.',
  'Contact submissions are emailed, not stored on this site.',
] as const

export default function PrivacyPage() {
  return (
    <>
      <section
        className="relative overflow-hidden border-b border-border/70"
        aria-labelledby="privacy-title"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_16%,rgba(216,195,154,0.28),transparent_30%),radial-gradient(circle_at_88%_6%,rgba(31,58,95,0.07),transparent_34%)]"
        />

        <div className="container-page relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14 lg:py-24">
          <div className="motion-enter max-w-3xl">
            <Badge variant="outline" className="mb-5 rounded-full px-3 py-1 text-xs font-medium">
              {PRIVACY.eyebrow}
            </Badge>
            <h1 id="privacy-title" className="text-4xl font-semibold tracking-tight sm:text-5xl">
              {PRIVACY.title}
            </h1>
            <div aria-hidden="true" className="gold-rule mt-5" />
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">
              {PRIVACY.intro}
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
              Effective date: {PRIVACY.effectiveDate}
            </p>
          </div>

          <aside
            className="motion-enter motion-enter-delay-1 rounded-2xl border border-border/70 bg-card/70 p-6 shadow-[0_24px_70px_-45px_rgba(25,24,19,0.55)]"
            aria-labelledby="privacy-glance-title"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
              <h2 id="privacy-glance-title" className="text-sm font-semibold">
                Privacy at a glance
              </h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {AT_A_GLANCE.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-border/70 pt-4 text-xs leading-5 text-muted-foreground">
              We collect what you choose to send and use it to respond to your inquiry.
            </p>
          </aside>
        </div>
      </section>

      <section className="section-pad" aria-label="Privacy statement details">
        <div className="container-page grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-14">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
              On this page
            </h2>
            <nav aria-label="Privacy statement sections" className="mt-4">
              <ol className="space-y-2 border-l border-border/70 pl-4">
                {PRIVACY.sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="rounded-sm text-sm leading-6 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                    >
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="mt-8 rounded-2xl border border-border/70 bg-card/70 p-5 shadow-[0_18px_50px_-40px_rgba(25,24,19,0.5)]">
              <h2 className="text-sm font-semibold">Privacy contact</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Questions or requests about this statement:
              </p>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <a
                    href={`mailto:${PRIVACY.contact.email}`}
                    className="inline-flex items-start gap-2 rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    <Mail className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="break-all">{PRIVACY.contact.email}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={PRIVACY.contact.phoneHref}
                    className="inline-flex items-start gap-2 rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    <Phone className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{PRIVACY.contact.phone}</span>
                  </a>
                </li>
                <li className="flex items-start gap-2 text-muted-foreground">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{PRIVACY.contact.address}</span>
                </li>
              </ul>
            </div>

            <p className="mt-6 text-xs leading-5 text-muted-foreground">
              For general inquiries, use our{' '}
              <Link
                href="/contact"
                className="rounded-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                contact page
              </Link>
              .
            </p>
          </aside>

          <div className="max-w-2xl">
            <div className="space-y-10">
              {PRIVACY.sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  aria-labelledby={`${section.id}-title`}
                  className="scroll-mt-28 border-t border-border/70 pt-8 first:border-0 first:pt-0"
                >
                  <h2
                    id={`${section.id}-title`}
                    className="text-xl font-semibold tracking-tight sm:text-2xl"
                  >
                    {section.title}
                  </h2>

                  <div className="mt-3 space-y-3 text-base leading-7 text-muted-foreground">
                    {section.blocks.map((block, index) => {
                      if (block.type === 'subheading') {
                        return (
                          <h3
                            key={`${section.id}-${index}`}
                            className="pt-2 text-base font-semibold text-foreground"
                          >
                            {block.text}
                          </h3>
                        )
                      }

                      if (block.type === 'list') {
                        return (
                          <ul
                            key={`${section.id}-${index}`}
                            className="list-disc space-y-1.5 pl-5 marker:text-primary"
                          >
                            {block.items.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        )
                      }

                      return <p key={`${section.id}-${index}`}>{block.text}</p>
                    })}
                  </div>
                </section>
              ))}
            </div>

            <div className="mt-10 rounded-2xl border border-border/70 bg-card/60 p-5 text-sm leading-6 text-muted-foreground">
              <p>
                This statement describes the current website. If you have a general question about
                our services, please use the{' '}
                <Link
                  href="/contact"
                  className="rounded-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  contact page
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
