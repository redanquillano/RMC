import { Award, Briefcase, Sparkles, type LucideIcon } from 'lucide-react'
import { WHY_RMC } from '@/features/marketing/content'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

const WHY_ICONS: LucideIcon[] = [Award, Briefcase, Sparkles]

export function WhySection() {
  return (
    <section className="section-pad border-b border-border bg-muted/20" aria-labelledby="why-title">
      <div className="container-page">
        <div className="max-w-2xl">
          <Badge variant="outline" className="mb-4 rounded-full px-3 py-1 text-xs font-medium">
            {WHY_RMC.eyebrow}
          </Badge>
          <h2 id="why-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {WHY_RMC.heading}
          </h2>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {WHY_RMC.cards.map((card, index) => {
            const Icon = WHY_ICONS[index] ?? Award

            return (
              <Card
                key={card.title}
                className="border border-border shadow-none ring-0 [--card-spacing:1.5rem]"
              >
                <CardHeader className="gap-4">
                  <span className="inline-flex size-10 items-center justify-center rounded-lg bg-accent text-primary ring-1 ring-primary/20">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-lg font-semibold tracking-tight">{card.title}</h3>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-6 text-muted-foreground">{card.body}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
