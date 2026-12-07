import { PARTNERSHIP_ORGANIZATIONS } from '@/features/partnerships/data/organizations'
import { PartnershipCard } from '@/features/partnerships/components/PartnershipCard'

export function PartnershipsDirectory() {
  return (
    <section className="section-pad" aria-label="Partnership organizations">
      <div className="container-page">
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {PARTNERSHIP_ORGANIZATIONS.map((organization) => (
            <li key={organization.id} data-reveal="" className="min-w-0">
              <PartnershipCard organization={organization} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
