import type { Metadata } from 'next'
import { SITE, SITE_URL } from '@/lib/site'
import { PartnershipsHero } from '@/features/partnerships/components/PartnershipsHero'
import { PartnershipsDirectory } from '@/features/partnerships/components/PartnershipsDirectory'

const title = 'Partnerships | Roku Management Consulting'
const description =
  "Explore government organizations and public-sector institutions associated with ROKU Management Consulting's areas of engagement."

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/partnerships' },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title,
    description,
    url: `${SITE_URL}/partnerships`,
    images: ['/opengraph-image'],
  },
}

export default function PartnershipsPage() {
  return (
    <>
      <PartnershipsHero />
      <PartnershipsDirectory />
    </>
  )
}
