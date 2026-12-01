import Link from 'next/link'
import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

type ComingSoonProps = {
  eyebrow: string
  title: string
  description: string
  note?: string
  children?: ReactNode
}

export function ComingSoon({ eyebrow, title, description, note, children }: ComingSoonProps) {
  return (
    <section className="section-pad" aria-labelledby="stub-title">
      <div className="container-page max-w-3xl">
        <Badge variant="outline" className="mb-5 rounded-full px-3 py-1 text-xs font-medium">
          {eyebrow}
        </Badge>
        <h1 id="stub-title" className="text-4xl font-semibold tracking-tight sm:text-5xl">
          {title}
        </h1>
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
          <Button asChild className="h-10 px-4">
            <Link href="/contact" prefetch={false}>
              Contact us
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-10 px-4">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
