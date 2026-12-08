import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BadgeCheck } from 'lucide-react'
import { HOME_HERO } from '@/features/marketing/content'
import { Button } from '@/components/ui/button'

const HERO_GALLERY = [
  {
    src: '/images/services-header-strategy.jpg',
    alt: 'Two consultants reviewing performance charts during a planning session.',
    label: 'Strategy',
    position: 'top-[66%] left-0 -rotate-[5deg] hover:-rotate-[3deg] sm:top-[63%]',
    caption: 'bottom-2.5 left-3 sm:bottom-3 sm:left-3.5',
    widthClass: 'w-[56%] sm:w-[47%]',
    sizes: '(max-width: 639px) 56vw, (max-width: 1023px) 34vw, 18vw',
  },
  {
    src: '/images/contact-consultation-handshake.jpg',
    alt: 'Two professionals shaking hands after a consulting meeting.',
    label: 'Partnership',
    position: 'top-[70%] right-0 rotate-[4deg] hover:rotate-[2deg] sm:top-[68%]',
    caption: 'right-3 bottom-2.5 sm:right-3.5 sm:bottom-3',
    widthClass: 'w-[56%] sm:w-[47%]',
    sizes: '(max-width: 639px) 56vw, (max-width: 1023px) 34vw, 18vw',
  },
  {
    src: '/images/hero-professional-training.jpg',
    alt: 'A presenter leading a professional training session for seated attendees.',
    label: 'Training',
    position: 'top-[7%] left-0 -rotate-[4deg] hover:-rotate-[2deg]',
    caption: 'bottom-2.5 left-3 sm:bottom-3 sm:left-3.5',
    widthClass: 'hidden w-[47%] sm:block sm:w-[47%]',
    sizes: '(max-width: 1023px) 36vw, 19vw',
  },
  {
    src: '/images/hero-program-planning.jpg',
    alt: 'Three professionals reviewing charts, documents, and a laptop at a planning table.',
    label: 'Planning',
    position: 'top-[15%] right-0 rotate-[3.5deg] hover:rotate-[1.5deg]',
    caption: 'right-3 bottom-2.5 sm:right-3.5 sm:bottom-3',
    widthClass: 'hidden w-[47%] sm:block sm:w-[47%]',
    sizes: '(max-width: 1023px) 36vw, 19vw',
  },
] as const

export function Hero() {
  return (
    <section
      className="relative overflow-hidden border-b border-border/70"
      aria-labelledby="hero-title"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_18%,rgba(216,195,154,0.32),transparent_32%),radial-gradient(circle_at_84%_8%,rgba(31,58,95,0.08),transparent_36%)]"
      />

      <div className="container-page relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:py-24">
        <div className="motion-enter max-w-2xl">
          <h1
            id="hero-title"
            className="max-w-[15ch] text-4xl leading-[1.03] font-semibold tracking-tight sm:text-5xl lg:text-[4rem]"
          >
            Innovative Solutions for <span className="text-primary">Government Contractors</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            {HOME_HERO.body}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild className="h-11 rounded-full px-6">
              <Link href={HOME_HERO.primaryCta.href} prefetch={false}>
                {HOME_HERO.primaryCta.label}
                <ArrowRight className="size-4" aria-hidden="true" data-arrow />
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-11 rounded-full px-6">
              <Link href={HOME_HERO.secondaryCta.href}>{HOME_HERO.secondaryCta.label}</Link>
            </Button>
          </div>
        </div>

        <div className="motion-enter motion-enter-delay-1 relative mx-auto w-full max-w-xl lg:mx-0 lg:justify-self-end">
          <div className="relative isolate aspect-[1/1.15] w-full sm:aspect-square">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 top-6 bottom-5 rotate-[1.2deg] rounded-[2.5rem] border border-champagne/60 bg-champagne/10 sm:inset-x-5 sm:top-8 sm:bottom-6"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[44%] -right-4 z-0 hidden size-24 rounded-full border border-champagne/60 sm:block"
            />

            <figure className="group absolute top-0 left-1/2 z-20 aspect-[4/5] w-[80%] -translate-x-1/2 -rotate-[0.8deg] overflow-hidden rounded-[1.6rem] border border-white/70 bg-muted shadow-[0_38px_95px_-42px_rgba(25,24,19,0.72)] transition-transform duration-500 ease-out hover:rotate-0 sm:w-[66%]">
              <Image
                src="/images/hero-corporate-team.jpg"
                alt="Colleagues collaborating around a table in a bright modern office."
                fill
                sizes="(max-width: 639px) 80vw, (max-width: 1023px) 45vw, 25vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                preload
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#12110d]/40 via-transparent to-transparent"
              />

              <figcaption className="absolute inset-x-3.5 bottom-3.5 sm:inset-x-4 sm:bottom-4">
                <div className="glass-panel-strong flex items-center gap-3 rounded-xl px-3 py-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-primary ring-1 ring-primary/20">
                    <BadgeCheck className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[0.62rem] font-semibold tracking-[0.16em] text-primary uppercase">
                      Certified
                    </p>
                    <p className="text-[0.72rem] leading-5 font-medium text-foreground">
                      Service-Disabled Veteran-Owned · SBA 8(a)
                    </p>
                  </div>
                </div>
              </figcaption>
            </figure>

            {HERO_GALLERY.map((photo) => (
              <figure
                key={photo.src}
                className={`group absolute z-10 aspect-[3/2] overflow-hidden rounded-2xl border border-white/70 bg-muted shadow-[0_26px_60px_-32px_rgba(25,24,19,0.6)] transition-[transform,translate,rotate,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_34px_75px_-32px_rgba(25,24,19,0.65)] ${photo.widthClass} ${photo.position}`}
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes={photo.sizes}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#12110d]/55 via-[#12110d]/5 to-transparent"
                />
                <figcaption className={`absolute ${photo.caption}`}>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-[#12110d]/55 px-2.5 py-1 text-[0.62rem] font-semibold tracking-[0.14em] text-white uppercase backdrop-blur-sm transition-[opacity,transform] duration-300 sm:translate-y-1.5 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
                    <span className="size-1.5 rounded-full bg-champagne" aria-hidden="true" />
                    {photo.label}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
