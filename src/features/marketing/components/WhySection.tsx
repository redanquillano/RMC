import Image from 'next/image'
import { Award, Briefcase, Sparkles, type LucideIcon } from 'lucide-react'
import { WHY_RMC } from '@/features/marketing/content'
import { Badge } from '@/components/ui/badge'

const WHY_ICONS: LucideIcon[] = [Award, Briefcase, Sparkles]

export function WhySection() {
  return (
    <section
      className="relative overflow-hidden border-b border-border/70 section-pad"
      aria-labelledby="why-title"
    >
      <Image
        src="/images/why-rmc-office-background.jpg"
        alt=""
        fill
        sizes="100vw"
        className="object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-background/90" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(216,195,154,0.22),transparent_34%)]"
      />

      <div className="container-page relative">
        <div className="max-w-2xl" data-reveal="">
          <Badge variant="outline" className="mb-4 rounded-full px-3 py-1 text-xs font-medium">
            {WHY_RMC.eyebrow}
          </Badge>
          <h2 id="why-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {WHY_RMC.heading}
          </h2>
          <div aria-hidden="true" className="gold-rule mt-5" />
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3" data-reveal-group="">
          {WHY_RMC.cards.map((card, index) => {
            const Icon = WHY_ICONS[index] ?? Award

            return (
              <div
                key={card.title}
                data-reveal=""
                className="glass-panel-strong flex h-full flex-col rounded-2xl p-6"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-lg bg-brand-blue-soft text-brand-blue ring-1 ring-brand-blue/15">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg leading-snug font-semibold tracking-tight">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-muted-foreground">{card.body}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
