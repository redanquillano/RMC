import { cn } from '@/lib/utils'
import { OFFICE_LOCATION } from '../data/officeLocation'
import { SUPPORTED_COUNTRY_NAMES } from '../data/supportLocations'
import { getWorldMapData } from '../data/worldMapData'
import { GlobalSupportMapClient } from './GlobalSupportMapClient'

/**
 * The original About hero image slot, now occupied by the interactive flat
 * world map. Country geometry is generated on the server from Natural Earth;
 * only the interactive client island is hydrated.
 */
export function GlobalSupportMap() {
  const data = getWorldMapData()

  return (
    <figure
      className={cn(
        'motion-enter motion-enter-delay-1 relative mx-auto min-w-0 w-full max-w-md overflow-hidden',
        'rounded-[1.5rem] border border-white/70 bg-muted',
        'shadow-[0_26px_80px_-42px_rgba(25,24,19,0.6)]',
        'lg:mx-0 lg:justify-self-end'
      )}
      aria-label="Global Support Coverage Map"
    >
      <div className="relative aspect-[4/3] w-full min-w-0">
        <GlobalSupportMapClient data={data} />
      </div>

      <figcaption className="sr-only">
        Interactive flat 3D world map. Supported countries: {SUPPORTED_COUNTRY_NAMES}. The ROKU
        office marker points to {OFFICE_LOCATION.name}, {OFFICE_LOCATION.formattedAddress}.
      </figcaption>
    </figure>
  )
}
