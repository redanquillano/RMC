import type { ReactNode } from 'react'
import Image from 'next/image'

export type AboutSectionImage = {
  src: string
  alt: string
}

type AboutSectionProps = {
  /** id for aria-labelledby target section. */
  id?: string
  /** id of the h2. */
  titleId: string
  heading: string
  image: AboutSectionImage
  /** alternate image side on large screens. */
  imageSide?: 'left' | 'right'
  /** top border separator. */
  bordered?: boolean
  children: ReactNode
}

/**
 * Alternating text + image About section. Server Component; reuses `next/image`
 * and the existing `ScrollReveal` `data-reveal` hooks. Semantic structure,
 * meaningful `alt`, responsive + reduced-motion safe; renders without JS.
 */
export function AboutSection({
  id,
  titleId,
  heading,
  image,
  imageSide = 'right',
  bordered = true,
  children,
}: AboutSectionProps) {
  return (
    <section
      id={id}
      className={`section-pad ${bordered ? 'border-t border-border/70' : ''}`}
      aria-labelledby={titleId}
    >
      <div className="container-page grid items-center gap-10 lg:grid-cols-[1fr_0.85fr] lg:gap-14">
        <div className={`max-w-3xl ${imageSide === 'left' ? 'lg:order-2' : ''}`} data-reveal="">
          <h2 id={titleId} className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {heading}
          </h2>
          <div aria-hidden="true" className="gold-rule mt-5" />
          <div className="mt-5 text-base leading-7 text-muted-foreground">{children}</div>
        </div>

        <figure
          className={`group motion-enter motion-enter-delay-1 relative mx-auto w-full max-w-md overflow-hidden rounded-[1.5rem] border border-white/70 bg-muted shadow-[0_26px_80px_-42px_rgba(25,24,19,0.6)] lg:mx-0 ${
            imageSide === 'left' ? 'lg:order-1 lg:justify-self-start' : 'lg:justify-self-end'
          }`}
          data-reveal=""
        >
          <div className="relative aspect-[4/3]">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12110d]/25 via-transparent to-transparent"
            />
          </div>
        </figure>
      </div>
    </section>
  )
}
