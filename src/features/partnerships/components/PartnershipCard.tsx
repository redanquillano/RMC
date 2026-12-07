import Image from 'next/image'
import { ExternalLink } from 'lucide-react'
import type { PartnershipOrganization } from '@/features/partnerships/data/organizations'
import { cn } from '@/lib/utils'

export function PartnershipCard({ organization }: { organization: PartnershipOrganization }) {
  return (
    <a
      href={organization.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${organization.name} — opens external website in a new tab`}
      className={cn(
        'card-interactive group flex h-full min-h-[15rem] min-w-0 flex-col rounded-2xl border border-border/70 bg-card p-5',
        'shadow-[0_18px_50px_-40px_rgba(25,24,19,0.5)] hover:border-primary/30 hover:bg-muted/40 hover:shadow-[0_24px_70px_-45px_rgba(25,24,19,0.55)]',
        'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50'
      )}
    >
      <span className="relative mb-4 flex h-20 w-full shrink-0 items-center justify-center rounded-xl border border-border/50 bg-[#ffffff] p-3">
        <Image
          src={organization.logoSrc}
          alt={organization.logoAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-contain p-3"
        />
      </span>

      <span className="text-balance text-sm font-semibold leading-6 text-foreground sm:text-base">
        {organization.name}
      </span>

      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-medium text-primary">
        Visit website
        <ExternalLink
          className="size-3.5 shrink-0 transition-transform"
          aria-hidden="true"
          data-arrow
        />
      </span>
    </a>
  )
}
