import { PARTNERSHIP_ORGANIZATIONS } from '@/features/partnerships/data/organizations'
import { PartnershipCard } from '@/features/partnerships/components/PartnershipCard'

export function PartnershipsDirectory() {
  return (
    <section className="section-pad" aria-label="Partnership organizations">
      <div className="container-page">
        <ul className="divide-y divide-border/70">
          {PARTNERSHIP_ORGANIZATIONS.map((organization) => (
            <li key={organization.id} data-reveal="" className="min-w-0 py-7">
              <PartnershipCard organization={organization} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
