import Link from 'next/link'
import { ArrowRight, BadgeCheck } from 'lucide-react'
import { HOME_HERO } from '@/features/marketing/content'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Logo3D } from '@/components/Logo3D'

export function Hero() {
  return (
    <section
      className="relative overflow-hidden border-b border-border"
      aria-labelledby="hero-title"
      data-logo-tilt-root
    >
      <div className="container-page grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:py-24">
        <div className="max-w-2xl">
          <Badge
            variant="outline"
            className="mb-6 h-auto max-w-full rounded-full border-primary/35 bg-accent px-3 py-1.5 text-left text-xs leading-snug font-medium whitespace-normal text-foreground"
          >
            <BadgeCheck className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            {HOME_HERO.badge}
          </Badge>

          <h1
            id="hero-title"
            className="max-w-[15ch] text-4xl leading-[1.04] font-semibold tracking-tight sm:text-5xl lg:text-6xl"
          >
            Innovative Solutions for <span className="text-primary">Government Contractors</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            {HOME_HERO.body}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild className="h-11 px-5">
              <Link href={HOME_HERO.primaryCta.href} prefetch={false}>
                {HOME_HERO.primaryCta.label}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-11 px-5">
              <Link href={HOME_HERO.secondaryCta.href}>{HOME_HERO.secondaryCta.label}</Link>
            </Button>
          </div>
        </div>

        <div className="flex justify-center lg:justify-end">
          <Logo3D />
        </div>
      </div>
    </section>
  )
}
