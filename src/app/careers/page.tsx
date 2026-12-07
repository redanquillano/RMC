import type { Metadata } from 'next'
import {
  findOpenPositionByTitle,
  getOpenPositions,
  sanitizePositionQuery,
} from '@/features/careers/data/positions'
import { CareersHero } from '@/features/careers/components/CareersHero'
import { AvailablePositions } from '@/features/careers/components/AvailablePositions'
import { JOB_DESCRIPTIONS } from '@/features/careers/data/jobDescriptions'
import { ApplicationProcess } from '@/features/careers/components/ApplicationProcess'
import { CareersCta } from '@/features/careers/components/CareersCta'
import { JobApplicationForm } from '@/features/careers/components/JobApplicationForm'

export const metadata: Metadata = {
  title: { absolute: 'Careers | ROKU Management Consulting' },
  description:
    'Explore career opportunities at ROKU Management Consulting and apply for open positions.',
  alternates: { canonical: '/careers' },
  openGraph: {
    type: 'website',
    title: 'Careers | ROKU Management Consulting',
    description:
      'Explore career opportunities at ROKU Management Consulting and apply for open positions.',
    url: '/careers',
  },
}

type SearchParamValue = string | string[] | undefined
type SearchParams = Promise<Record<string, SearchParamValue>>

function firstParam(value: SearchParamValue): string {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

export default async function CareersPage({ searchParams }: { searchParams?: SearchParams }) {
  const openPositions = getOpenPositions()
  const params = searchParams ? await searchParams : {}

  // Optional preselection. The query value only preselects a dropdown option; it
  // is sanitized, must match an approved open position, and is re-validated
  // server-side on submission. Unknown values silently preselect nothing.
  const requestedPosition = sanitizePositionQuery(firstParam(params.position))
  const initialPosition = requestedPosition
    ? (findOpenPositionByTitle(requestedPosition)?.title ?? '')
    : ''

  return (
    <>
      <CareersHero />
      <AvailablePositions positions={openPositions} items={JOB_DESCRIPTIONS} />
      <JobApplicationFormSection positions={openPositions} initialPosition={initialPosition} />
      <ApplicationProcess />
      <CareersCta />
    </>
  )
}

function JobApplicationFormSection({
  positions,
  initialPosition,
}: {
  positions: ReturnType<typeof getOpenPositions>
  initialPosition: string
}) {
  return (
    <section
      id="apply"
      className="section-pad border-t border-border/70 scroll-mt-24"
      aria-labelledby="apply-title"
    >
      <div className="container-page">
        <div className="max-w-2xl" data-reveal="">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Careers</p>
          <h2 id="apply-title" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Apply for a Position
          </h2>
          <div aria-hidden="true" className="gold-rule mt-5" />
          <p className="mt-5 text-base leading-7 text-muted-foreground">
            Submit your application for a currently open position. Positions are limited to approved
            openings; we don&apos;t accept applications for roles that aren&apos;t advertised here.
          </p>
        </div>

        <div className="mt-8 glass-panel-strong rounded-2xl p-6 sm:p-8">
          <JobApplicationForm
            key={initialPosition}
            positions={positions}
            initialPosition={initialPosition}
          />
        </div>
      </div>
    </section>
  )
}
