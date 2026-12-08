import type { Metadata } from 'next'
import { ContactSection } from '@/features/contact/components/ContactSection'
import { ContactForm } from '@/features/contact/components/ContactForm'
import { INQUIRY_TYPE_VALUES, type InquiryType } from '@/features/contact/constants'
import type { ContactFormValues } from '@/features/contact/schema'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Contact Roku Management Consulting to request a free consultation, discuss a partnership, or request a proposal.',
  alternates: { canonical: '/contact' },
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title: `Contact Us | ${SITE.name}`,
    description:
      'Request a free consultation, discuss a partnership, or request a proposal from Roku Management Consulting.',
    url: `${SITE.url}/contact`,
    images: ['/opengraph-image'],
  },
}

type SearchParamValue = string | string[] | undefined
type SearchParams = Promise<Record<string, SearchParamValue>>

function firstParam(value: SearchParamValue): string {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

function isInquiryType(value: string): value is InquiryType {
  return (INQUIRY_TYPE_VALUES as readonly string[]).includes(value)
}

export default async function ContactPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const requestedType = firstParam(params.type)
  // General inquiries only. Unknown types fall back safely; recruitment types
  // (e.g. `resume`) are not accepted. `position` is ignored entirely.
  const type: InquiryType = isInquiryType(requestedType) ? requestedType : 'consultation'

  const initialValues: ContactFormValues = {
    type,
    name: '',
    email: '',
    phone: '',
    company: '',
    message: '',
    website: '',
  }

  return (
    <ContactSection
      headingAs="h1"
      page
      form={<ContactForm key={type} initialValues={initialValues} />}
    />
  )
}
