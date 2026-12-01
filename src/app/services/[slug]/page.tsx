import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ComingSoon } from '@/components/ui/ComingSoon'
import { getService, SERVICES } from '@/lib/services'

type ServicePageProps = {
  params: Promise<{ slug: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return SERVICES.map((service) => ({ slug: service.slug }))
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params
  const service = getService(slug)
  if (!service) return { title: 'Service not found' }

  return {
    title: service.title,
    description: service.description,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: {
      type: 'website',
      title: `${service.title} | Roku Management Consulting`,
      description: service.description,
      url: `/services/${service.slug}`,
    },
  }
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params
  const service = getService(slug)
  if (!service) notFound()

  return (
    <ComingSoon
      eyebrow="Services"
      title={service.title}
      description={service.blurb}
      note="Detailed service information is coming soon. Contact us to discuss your requirements and receive a tailored approach."
    >
      <p>{service.description}</p>
    </ComingSoon>
  )
}
