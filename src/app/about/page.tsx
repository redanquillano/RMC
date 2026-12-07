import type { Metadata } from 'next'
import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { CertificationsStrip } from '@/features/marketing/components/CertificationsStrip'
import { CtaSection } from '@/features/marketing/components/CtaSection'
import { GlobalSupportGlobe } from '@/features/about/components/GlobalSupportGlobe'
import { OfficeLocationMap } from '@/features/about/components/OfficeLocationMap'
import { ABOUT } from './content'
import { AboutSection } from './AboutSection'

export const metadata: Metadata = {
  title: 'About Roku Management Consulting',
  description:
    'Roku Management Consulting, LLC is a certified 8(a) Service-Disabled Veteran-Owned Small Business serving government, public, and private sector clients with over a decade of specialized experience.',
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return (
    <>
      <section
        className="relative overflow-hidden border-b border-border/70 section-pad"
        aria-labelledby="about-title"
      >
        <div className="container-page grid items-start gap-10 lg:grid-cols-[1fr_0.85fr] lg:gap-14">
          <div className="motion-enter max-w-2xl">
            <Badge variant="outline" className="mb-5 rounded-full px-3 py-1 text-xs font-medium">
              {ABOUT.eyebrow}
            </Badge>
            <h1 id="about-title" className="text-4xl font-semibold tracking-tight sm:text-5xl">
              {ABOUT.title}
            </h1>
            <div aria-hidden="true" className="gold-rule mt-5" />
            <p className="mt-5 text-base leading-7 text-muted-foreground">{ABOUT.intro}</p>
          </div>

          <figure className="motion-enter motion-enter-delay-1 relative mx-auto w-full max-w-md overflow-hidden rounded-[1.5rem] border border-white/70 bg-muted shadow-[0_26px_80px_-42px_rgba(25,24,19,0.6)] lg:mx-0 lg:justify-self-end">
            <div className="relative aspect-[4/3]">
              <Image
                src={ABOUT.image.src}
                alt={ABOUT.image.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
                preload
              />
            </div>
          </figure>
        </div>
      </section>

      <section
        id="global-support"
        className="section-pad border-t border-border/70"
        aria-labelledby="where-we-provide-services-title"
        data-reveal=""
      >
        <div className="container-page grid items-center gap-10 lg:grid-cols-[1fr_0.85fr] lg:gap-14">
          <div className="max-w-2xl">
            <h2
              id="where-we-provide-services-title"
              className="text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              Where We Provide Our Services
            </h2>
            <div aria-hidden="true" className="gold-rule mt-5" />
          </div>
          <GlobalSupportGlobe />
        </div>
      </section>

      <OfficeLocationMap />

      <AboutSection
        id="about-legacy"
        titleId="about-legacy-title"
        heading={ABOUT.legacy.heading}
        image={ABOUT.legacy.image}
        imageSide="right"
        bordered={false}
      >
        <p>{ABOUT.legacy.body}</p>
      </AboutSection>

      <AboutSection
        id="about-mission"
        titleId="about-mission-title"
        heading={ABOUT.mission.heading}
        image={ABOUT.mission.image}
        imageSide="left"
      >
        {ABOUT.mission.body.map((paragraph) => (
          <p key={paragraph} className="mt-4 first:mt-0">
            {paragraph}
          </p>
        ))}
      </AboutSection>

      <AboutSection
        id="about-technology"
        titleId="about-technology-title"
        heading={ABOUT.technology.heading}
        image={ABOUT.technology.image}
        imageSide="right"
      >
        <p>{ABOUT.technology.body}</p>
      </AboutSection>

      <AboutSection
        id="about-partnership"
        titleId="about-partnership-title"
        heading={ABOUT.partnership.heading}
        image={ABOUT.partnership.image}
        imageSide="left"
      >
        <p>{ABOUT.partnership.body}</p>
      </AboutSection>

      <AboutSection
        id="about-excellence"
        titleId="about-excellence-title"
        heading={ABOUT.excellence.heading}
        image={ABOUT.excellence.image}
        imageSide="right"
      >
        <p>{ABOUT.excellence.body}</p>
      </AboutSection>

      <CertificationsStrip />

      <AboutSection
        id="about-closing"
        titleId="about-closing-title"
        heading={ABOUT.closing.heading}
        image={ABOUT.closing.image}
        imageSide="left"
      >
        <p>{ABOUT.closing.body}</p>
      </AboutSection>

      <CtaSection />
    </>
  )
}
