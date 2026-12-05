import type { Metadata } from 'next'
import { SITE } from '@/lib/site'
import { Hero } from '@/features/marketing/components/Hero'
import { CertificationsStrip } from '@/features/marketing/components/CertificationsStrip'
import { ServicesSection } from '@/features/marketing/components/ServicesSection'
import { WhySection } from '@/features/marketing/components/WhySection'
import { CtaSection } from '@/features/marketing/components/CtaSection'
import { ContactSection } from '@/features/contact/components/ContactSection'
import { DeferredContactForm } from '@/features/contact/components/DeferredContactForm'

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} | ${SITE.tagline}` },
  description: SITE.description,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title: `${SITE.name} | ${SITE.tagline}`,
    description: SITE.description,
    url: SITE.url,
  },
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <ServicesSection />
      <WhySection />
      <CtaSection />
      <ContactSection id="contact" form={<DeferredContactForm />} />
      <CertificationsStrip />
    </>
  )
}
