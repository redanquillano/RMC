import type { Metadata } from 'next'
import { ContactSection } from '@/features/contact/components/ContactSection'
import { ContactForm } from '@/features/contact/components/ContactForm'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Contact Roku Management Consulting to request a free consultation, submit your resume, discuss a partnership, or request a proposal.',
  alternates: { canonical: '/contact' },
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title: `Contact Us | ${SITE.name}`,
    description:
      'Request a free consultation, submit a resume, discuss a partnership, or request a proposal from Roku Management Consulting.',
    url: `${SITE.url}/contact`,
  },
}

export default function ContactPage() {
  return <ContactSection headingAs="h1" page form={<ContactForm />} />
}
