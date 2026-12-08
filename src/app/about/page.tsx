import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CertificationsStrip } from '@/features/marketing/components/CertificationsStrip'
import { CtaSection } from '@/features/marketing/components/CtaSection'
import { GlobalSupportMap } from '@/features/about/components/GlobalSupportMap'
import { SITE } from '@/lib/site'
import { ABOUT } from './content'
import { AboutSection } from './AboutSection'

const description =
  'Roku Management Consulting, LLC is a certified 8(a) Service-Disabled Veteran-Owned Small Business founded in 2019 and headquartered in Henrico, Virginia.'

export const metadata: Metadata = {
  title: 'About Roku Management Consulting',
  description,
  alternates: { canonical: '/about' },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title: 'About Roku Management Consulting | Roku Management Consulting',
    description,
    url: '/about',
    images: ['/opengraph-image'],
  },
}

const textLinkClass =
  'font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none'

export default function AboutPage() {
  return (
    <>
      <section
        className="relative overflow-hidden border-b border-border/70 section-pad"
        aria-labelledby="about-title"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_16%,rgba(216,195,154,0.26),transparent_34%),radial-gradient(circle_at_86%_10%,rgba(31,58,95,0.07),transparent_32%)]"
        />

        <div className="container-page relative grid items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(16rem,0.9fr)] lg:gap-14">
          <div className="motion-enter max-w-3xl">
            <Badge variant="outline" className="mb-5 rounded-full px-3 py-1 text-xs font-medium">
              {ABOUT.eyebrow}
            </Badge>
            <h1
              id="about-title"
              className="max-w-[16ch] text-4xl leading-[1.04] font-semibold tracking-tight sm:text-5xl lg:text-[3.75rem]"
            >
              {ABOUT.title}
            </h1>
            <div aria-hidden="true" className="gold-rule mt-5" />
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              {ABOUT.intro}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild className="h-11 rounded-full px-6">
                <Link href="/services">
                  Explore our services
                  <ArrowRight className="size-4" aria-hidden="true" data-arrow />
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-11 rounded-full px-6">
                <Link href="/contact">Contact us</Link>
              </Button>
            </div>
          </div>

          <dl className="motion-enter motion-enter-delay-1 grid grid-cols-1 gap-5 border-t border-border pt-7 sm:grid-cols-3 lg:grid-cols-1 lg:gap-7 lg:border-t-0 lg:border-l lg:pt-1 lg:pl-10">
            {ABOUT.facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-primary">
                  {fact.label}
                </dt>
                <dd className="mt-1 text-base font-medium text-foreground sm:text-lg">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section
        id="global-support"
        className="section-pad border-t border-border/70"
        aria-labelledby="where-we-provide-services-title"
      >
        <div className="container-page">
          <div className="max-w-3xl" data-reveal="">
            <h2
              id="where-we-provide-services-title"
              className="text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              {ABOUT.coverage.heading}
            </h2>
            <div aria-hidden="true" className="gold-rule mt-5" />
            <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              {ABOUT.coverage.body}
            </p>
          </div>

          <div className="mt-8">
            <GlobalSupportMap />
          </div>
        </div>
      </section>

      <AboutSection
        id="about-legacy"
        titleId="about-legacy-title"
        heading={ABOUT.legacy.heading}
        image={ABOUT.legacy.image}
        imageSide="right"
      >
        <p>{ABOUT.legacy.body}</p>
      </AboutSection>

      <AboutSection
        id="about-mission"
        titleId="about-mission-title"
        heading={ABOUT.missionVision.heading}
        image={ABOUT.missionVision.image}
        imageSide="left"
      >
        <h3 className="text-lg font-semibold text-foreground">
          {ABOUT.missionVision.missionHeading}
        </h3>
        <p className="mt-2">{ABOUT.missionVision.missionBody}</p>

        <h3 className="mt-7 text-lg font-semibold text-foreground">
          {ABOUT.missionVision.visionHeading}
        </h3>
        <p className="mt-2">{ABOUT.missionVision.visionBody}</p>
      </AboutSection>

      <AboutSection
        id="about-values"
        titleId="about-values-title"
        heading={ABOUT.values.heading}
        image={ABOUT.values.image}
        imageSide="right"
      >
        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {ABOUT.values.items.map((value) => (
            <div key={value.name} className="border-l border-primary/25 pl-4">
              <h3 className="text-base font-semibold text-foreground">{value.name}</h3>
              <p className="mt-1.5 text-sm leading-6">{value.body}</p>
            </div>
          ))}
        </div>
      </AboutSection>

      <AboutSection
        id="about-who-we-serve"
        titleId="about-who-we-serve-title"
        heading={ABOUT.whoWeServe.heading}
        image={ABOUT.whoWeServe.image}
        imageSide="left"
      >
        <p>{ABOUT.whoWeServe.body}</p>
        <p className="mt-4">
          For more on how we can support your organization,{' '}
          <Link href="/services" className={textLinkClass}>
            explore our services
          </Link>
          ,{' '}
          <Link href="/solutions" className={textLinkClass}>
            review our solutions
          </Link>
          , or{' '}
          <Link href="/partnerships" className={textLinkClass}>
            see the organizations we work with
          </Link>
          .
        </p>
      </AboutSection>

      <AboutSection
        id="about-technology"
        titleId="about-technology-title"
        heading={ABOUT.technology.heading}
        image={ABOUT.technology.image}
        imageSide="right"
      >
        <p>{ABOUT.technology.body}</p>
        <p className="mt-4">
          <Link href={ABOUT.technology.linkHref} className={textLinkClass}>
            {ABOUT.technology.linkLabel}
          </Link>
          .
        </p>
      </AboutSection>

      <CertificationsStrip
        sectionLabel={ABOUT.certifications.sectionLabel}
        eyebrow={ABOUT.certifications.eyebrow}
        heading={ABOUT.certifications.heading}
        caption={ABOUT.certifications.caption}
        identifiers={ABOUT.certifications.identifiers}
      />

      <CtaSection content={ABOUT.partner} />
    </>
  )
}
