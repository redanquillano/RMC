import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { HOME_CTA } from '@/features/marketing/content'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export type CtaContent = {
  eyebrow: string
  heading: string
  body: string
  cta: {
    label: string
    href: string
  }
}

type CtaSectionProps = {
  content?: CtaContent
}

export function CtaSection({ content = HOME_CTA }: CtaSectionProps = {}) {
  return (
    <section
      className="relative overflow-hidden border-b border-border/70"
      aria-labelledby="cta-title"
    >
      <Image
        src="/images/cta-conference-room.jpg"
        alt=""
        fill
        sizes="100vw"
        className="object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-[#101826]/80" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#101826]/90 via-[#101826]/65 to-[#101826]/35"
      />

      <div className="container-page relative py-14 sm:py-16">
        <div
          data-reveal=""
          className="glass-panel-strong rounded-3xl px-6 py-8 sm:px-9 sm:py-10 lg:flex lg:items-center lg:justify-between lg:gap-10"
        >
          <div className="max-w-2xl">
            <Badge
              variant="outline"
              className="mb-4 rounded-full border-primary/30 bg-accent px-3 py-1 text-xs font-medium text-foreground"
            >
              {content.eyebrow}
            </Badge>
            <h2
              id="cta-title"
              className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            >
              {content.heading}
            </h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">{content.body}</p>
          </div>
          <Button asChild className="mt-6 h-11 shrink-0 rounded-full px-6 lg:mt-0">
            <Link href={content.cta.href} prefetch={false}>
              {content.cta.label}
              <ArrowRight className="size-4" aria-hidden="true" data-arrow />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
