import { Badge } from '@/components/ui/badge'

export const PARTNERSHIPS_PAGE_DESCRIPTION =
  "Explore the government organizations and public-sector institutions associated with ROKU Management Consulting's areas of engagement."

export function PartnershipsHero() {
  return (
    <section
      className="relative overflow-hidden border-b border-border/70"
      aria-labelledby="partnerships-title"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_16%,rgba(216,195,154,0.24),transparent_30%),radial-gradient(circle_at_88%_8%,rgba(31,58,95,0.06),transparent_34%)]"
      />
      <div className="container-page relative py-14 sm:py-20 lg:py-24">
        <div className="motion-enter max-w-3xl">
          <Badge
            variant="outline"
            className="mb-5 rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.16em]"
          >
            PARTNERSHIPS
          </Badge>
          <h1
            id="partnerships-title"
            className="max-w-4xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl"
          >
            Building Connections. Supporting Missions.
          </h1>
          <div aria-hidden="true" className="gold-rule mt-6" />
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            {PARTNERSHIPS_PAGE_DESCRIPTION}
          </p>
        </div>
      </div>
    </section>
  )
}
