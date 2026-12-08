import Image from 'next/image'
import { ExternalLink } from 'lucide-react'
import type { PartnershipOrganization } from '@/features/partnerships/data/organizations'

export function PartnershipCard({ organization }: { organization: PartnershipOrganization }) {
  return (
    <article className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-[8rem_minmax(0,1fr)] lg:items-center lg:gap-8">
      <span className="relative block h-24 w-32 shrink-0 rounded-xl bg-white">
        <Image
          src={organization.logoSrc}
          alt={organization.logoAlt}
          fill
          sizes="8rem"
          className="object-contain"
        />
      </span>

      <div className="min-w-0">
        <h2 className="text-balance text-lg font-semibold leading-6 tracking-tight text-foreground sm:text-xl">
          {organization.name}
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
          {organization.description}
        </p>
        <a
          href={organization.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit Official Website for ${organization.name} — opens in a new tab`}
          className="mt-4 inline-flex max-w-full items-center gap-1.5 rounded-sm text-sm font-medium text-primary transition-colors hover:text-primary-hover focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Visit Official Website
          <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </article>
  )
}
