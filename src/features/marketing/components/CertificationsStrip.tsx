import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { CERTIFICATIONS } from '@/features/marketing/content'

export function CertificationsStrip() {
  return (
    <section
      aria-label="Certifications"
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
            Certifications
          </Badge>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl mb-6">
            Trusted certifications
          </h2>
          <div aria-hidden="true" className="gold-rule mx-auto mb-10" />

          <div className="glass-panel-strong rounded-2xl p-6 sm:p-10 mx-auto max-w-[38rem] border border-border flex flex-wrap items-center justify-center gap-6">
            {CERTIFICATIONS.logos.map((logo) => (
              <Image
                key={logo.src}
                src={logo.src}
                alt={logo.alt}
                width={180}
                height={180}
                sizes="(max-width: 640px) 40vw, 12rem"
                quality={100}
                className="h-auto w-28 max-w-full sm:w-36"
              />
            ))}
          </div>

          <p className="mt-8 max-w-xl mx-auto text-base leading-7 text-muted-foreground">
            {CERTIFICATIONS.caption}
          </p>
        </div>
      </div>
    </section>
  )
}
