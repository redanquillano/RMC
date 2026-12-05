import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

type ComingSoonProps = {
  eyebrow: string
  title: string
  description: string
  note?: string
  image?: {
    src: string
    alt: string
  }
  children?: ReactNode
}

export function ComingSoon({
  eyebrow,
  title,
  description,
  note,
  image,
  children,
}: ComingSoonProps) {
  return (
    <section className="relative overflow-hidden section-pad" aria-labelledby="stub-title">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_10%,rgba(216,195,154,0.22),transparent_28%)]"
      />

      <div
        className={
          image
            ? 'container-page relative grid items-start gap-10 lg:grid-cols-[1fr_0.85fr] lg:gap-14'
            : 'container-page relative max-w-3xl'
        }
      >
        <div className="motion-enter">
          <Badge variant="outline" className="mb-5 rounded-full px-3 py-1 text-xs font-medium">
            {eyebrow}
          </Badge>
          <h1 id="stub-title" className="text-4xl font-semibold tracking-tight sm:text-5xl">
            {title}
          </h1>
          <div aria-hidden="true" className="gold-rule mt-5" />
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">{description}</p>

          {children && (
            <div className="mt-8 border-t border-border pt-8 text-sm leading-7 text-muted-foreground">
              {children}
            </div>
          )}

          <p className="mt-8 max-w-2xl text-sm leading-6 text-muted-foreground">
            {note ?? 'This page is being prepared. In the meantime, our team is ready to help.'}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild className="h-10 rounded-full px-5">
              <Link href="/contact" prefetch={false}>
                Contact us
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-10 rounded-full px-5">
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </div>

        {image && (
          <div className="motion-enter motion-enter-delay-1 relative lg:sticky lg:top-28">
            <div
              aria-hidden="true"
              className="absolute -inset-x-3 -top-3 bottom-6 rotate-[1.5deg] rounded-[1.75rem] border border-champagne/70 bg-champagne/10"
            />
            <figure className="relative overflow-hidden rounded-[1.5rem] border border-white/70 bg-muted shadow-[0_26px_80px_-42px_rgba(25,24,19,0.6)]">
              <div className="relative aspect-[4/3]">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                  preload
                />
              </div>
            </figure>
          </div>
        )}
      </div>
    </section>
  )
}
