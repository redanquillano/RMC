import type { Metadata } from 'next'
import { ContactSection } from '@/features/contact/components/ContactSection'
import { ContactForm } from '@/features/contact/components/ContactForm'
import { INQUIRY_TYPE_VALUES, type InquiryType } from '@/features/contact/constants'
import type { ContactFormValues } from '@/features/contact/schema'
import { findOpenPositionByTitle, sanitizePositionQuery } from '@/features/careers/data/positions'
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
  const type: InquiryType = isInquiryType(requestedType) ? requestedType : 'consultation'
  const requestedPosition =
    type === 'resume' ? sanitizePositionQuery(firstParam(params.position)) : ''
  const openPosition = requestedPosition ? findOpenPositionByTitle(requestedPosition) : undefined
  const hasUnknownPosition = Boolean(requestedPosition) && !openPosition
  const position = openPosition?.title ?? ''
  const message = openPosition
    ? `I would like to apply for the position of ${openPosition.title}. Please find my resume attached for your consideration.`
    : hasUnknownPosition
      ? 'I would like to submit my resume for consideration for future opportunities. Please find my resume attached.'
      : ''

  const initialValues: ContactFormValues = {
    type,
    name: '',
    email: '',
    phone: '',
    company: '',
    position,
    message,
    website: '',
  }

  return (
    <ContactSection
      headingAs="h1"
      page
      resume={type === 'resume'}
      form={
        <ContactForm
          key={`${type}:${position}:${hasUnknownPosition ? 'not-open' : 'open'}`}
          initialValues={initialValues}
          positionNotice={hasUnknownPosition}
        />
      }
    />
  )
}
