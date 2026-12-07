import { ArrowRight, MapPin, Navigation } from 'lucide-react'
import { cn } from '@/lib/utils'
import { OFFICE_LOCATION } from '../data/officeLocation'

const buttonClassName =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-[color,background-color,border-color,transform] duration-200 ease-out hover:border-primary/40 hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transform-none'

const embedUrl = `https://www.google.com/maps?q=${encodeURIComponent(
  OFFICE_LOCATION.formattedAddress
)}&output=embed`

/** Physical office Google Maps. Separate from the 3D service-coverage globe. */
export function OfficeLocationMap() {
  return (
    <section
      id="office-location"
      className="section-pad border-t border-border/70"
      aria-labelledby="office-location-title"
    >
      <div className="container-page grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
        <div className="max-w-2xl" data-reveal="">
          <h2
            id="office-location-title"
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Office Location
          </h2>
          <div aria-hidden="true" className="gold-rule mt-5" />
          <address className="mt-5 not-italic text-base leading-7 text-muted-foreground">
            <span className="block font-semibold text-foreground">{OFFICE_LOCATION.name}</span>
            <span className="block">{OFFICE_LOCATION.address.street}</span>
            <span className="block">
              {OFFICE_LOCATION.address.city}, {OFFICE_LOCATION.address.state}{' '}
              {OFFICE_LOCATION.address.postalCode}
            </span>
            <span className="block">{OFFICE_LOCATION.address.country}</span>
          </address>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href={OFFICE_LOCATION.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClassName}
            >
              <Navigation className="size-4 shrink-0" aria-hidden="true" />
              <span>Get Directions</span>
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" data-arrow />
            </a>
            <a
              href={OFFICE_LOCATION.locationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonClassName, 'border-primary/30')}
            >
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              <span>Open in Google Maps</span>
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" data-arrow />
            </a>
          </div>
        </div>

        <figure className="relative mx-auto min-w-0 w-full max-w-full overflow-hidden rounded-[1.5rem] border border-border/70 bg-card shadow-[0_26px_80px_-42px_rgba(25,24,19,0.55)] lg:mx-0 lg:justify-self-end">
          <div className="relative aspect-[4/3] min-h-[18rem] w-full sm:min-h-[22rem] lg:min-h-[24rem]">
            <iframe
              title={`Google Map of ${OFFICE_LOCATION.name}, ${OFFICE_LOCATION.formattedAddress}`}
              src={embedUrl}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
          <figcaption className="sr-only">
            Interactive Google Maps location for {OFFICE_LOCATION.name},{' '}
            {OFFICE_LOCATION.formattedAddress}.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
