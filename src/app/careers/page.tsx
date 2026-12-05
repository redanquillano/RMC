import type { Metadata } from 'next'
import { getOpenPositions } from '@/features/careers/data/positions'
import { CareersHero } from '@/features/careers/components/CareersHero'
import { AvailablePositions } from '@/features/careers/components/AvailablePositions'
import { JOB_DESCRIPTIONS } from '@/features/careers/data/jobDescriptions'
import { ApplicationProcess } from '@/features/careers/components/ApplicationProcess'
import { CareersCta } from '@/features/careers/components/CareersCta'

export const metadata: Metadata = {
  title: { absolute: 'Careers | ROKU Management Consulting' },
  description:
    'Explore career opportunities at ROKU Management Consulting and submit your resume for consideration.',
  alternates: { canonical: '/careers' },
  openGraph: {
    type: 'website',
    title: 'Careers | ROKU Management Consulting',
    description:
      'Explore career opportunities at ROKU Management Consulting and submit your resume for consideration.',
    url: '/careers',
  },
}

export default function CareersPage() {
  const openPositions = getOpenPositions()

  return (
    <>
      <CareersHero />
      <AvailablePositions positions={openPositions} items={JOB_DESCRIPTIONS} />
      <ApplicationProcess />
      <CareersCta />
    </>
  )
}
