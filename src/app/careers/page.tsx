import type { Metadata } from 'next'
import {
  findPositionByTitle,
  getPositions,
  sanitizePositionQuery,
} from '@/features/careers/data/positions'
import { CareersHero } from '@/features/careers/components/CareersHero'
import { AvailablePositions } from '@/features/careers/components/AvailablePositions'
import {
  JOB_DESCRIPTIONS,
  findApplicationPositionById,
  findApplicationPositionByTitle,
  getApplicationPositions,
  type ApplicationPosition,
} from '@/features/careers/data/jobDescriptions'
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
    images: ['/opengraph-image'],
  },
}

type SearchParamValue = string | string[] | undefined
type SearchParams = Promise<Record<string, SearchParamValue>>

function firstParam(value: SearchParamValue): string {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

export default async function CareersPage({ searchParams }: { searchParams?: SearchParams }) {
  const positions = getPositions()
  const applicationPositions = getApplicationPositions()
  const params = searchParams ? await searchParams : {}

  // Optional preselection from a card's Apply Now link. The stable position
  // ID (preferred) or legacy title is sanitized and validated against the
  // shared application-position source; unknown values preselect nothing.
  // The selected canonical title is re-validated server-side on submission.
  const requestedPositionId = sanitizePositionQuery(firstParam(params.positionId))
  const requestedPosition = sanitizePositionQuery(firstParam(params.position))
  const initialPosition = requestedPositionId
    ? (findApplicationPositionById(requestedPositionId)?.title ?? '')
    : requestedPosition
      ? (findApplicationPositionByTitle(requestedPosition)?.title ??
        findPositionByTitle(requestedPosition)?.title ??
        '')
      : ''

  return (
    <>
      <CareersHero />
      <AvailablePositions positions={positions} items={JOB_DESCRIPTIONS} />
      <JobApplicationFormSection
        positions={applicationPositions}
        initialPosition={initialPosition}
      />
      <ApplicationProcess />
      <CareersCta />
    </>
  )
}

function JobApplicationFormSection({
  positions,
  initialPosition,
}: {
  positions: ApplicationPosition[]
  initialPosition: string
}) {
  return (
    <section
      id="apply"
      className="section-pad border-t border-border/70 scroll-mt-24"
      aria-labelledby="apply-title"
    >
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Careers</p>
          <h2 id="apply-title" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Apply for a Position
          </h2>
          <div aria-hidden="true" className="gold-rule mt-5" />
          <p className="mt-5 text-base leading-7 text-muted-foreground">
            Submit your application for a listed position. Positions are limited to those advertised
            here; we don&apos;t accept applications for roles that aren&apos;t listed here.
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
