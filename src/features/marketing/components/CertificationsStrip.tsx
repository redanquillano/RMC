import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { CERTIFICATIONS } from '@/features/marketing/content'

export type CertificationIdentifier = {
  label: string
  value: string
}

type CertificationsStripProps = {
  sectionLabel?: string
  eyebrow?: string
  heading?: string
  caption?: string
  identifiers?: readonly CertificationIdentifier[]
}

export function CertificationsStrip({
  sectionLabel = 'Certifications',
  eyebrow = 'Certifications',
  heading = 'Trusted certifications',
  caption = CERTIFICATIONS.caption,
  identifiers,
}: CertificationsStripProps = {}) {
  return (
    <section
      aria-label={sectionLabel}
      className="section-pad border-t border-border bg-background"
    >
      <div className="container-page relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(128,97,39,0.06),transparent_50%)]"
        />

        <div data-reveal="" className="relative max-w-3xl mx-auto text-center">
          <Badge
            variant="outline"
            className="mb-4 inline-flex rounded-full px-3 py-1 text-xs font-medium text-muted-foreground border-border"
          >
            {eyebrow}
          </Badge>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl mb-6">{heading}</h2>
          <div aria-hidden="true" className="gold-rule mx-auto mb-10" />

          <div className="glass-panel-strong rounded-2xl p-4 sm:p-6 mx-auto max-w-[38rem] border border-border grid grid-cols-4 items-center justify-center gap-2 sm:gap-4">
            {CERTIFICATIONS.logos.map((logo) => (
              <Image
                key={logo.src}
                src={logo.src}
                alt={logo.alt}
                width={180}
                height={180}
                sizes="(max-width: 639px) 3rem, (max-width: 1023px) 4rem, 5rem"
                quality={100}
                className="mx-auto h-12 w-12 max-w-full object-contain sm:h-16 sm:w-16 lg:h-20 lg:w-20"
              />
            ))}
          </div>

          <p className="mt-8 max-w-xl mx-auto text-base leading-7 text-muted-foreground">
            {caption}
          </p>

          {identifiers && identifiers.length > 0 ? (
            <dl className="mt-6 flex flex-wrap items-start justify-center gap-x-10 gap-y-4">
              {identifiers.map((identifier) => (
                <div key={identifier.label}>
                  <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    {identifier.label}
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold tracking-wide text-foreground">
                    {identifier.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </div>
    </section>
  )
}
