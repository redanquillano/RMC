'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'

const ContactForm = dynamic(() => import('./ContactForm').then((module) => module.ContactForm), {
  ssr: false,
  loading: () => <ContactFormSkeleton />,
})

function ContactFormSkeleton() {
  return (
    <div className="contact-form-skeleton grid min-h-[34rem] gap-5 py-1" aria-hidden="true">
      <div className="grid gap-2">
        <div className="h-4 w-24 rounded bg-muted" />
        <div className="h-10 w-full rounded-md bg-muted" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <div className="h-4 w-16 rounded bg-muted" />
          <div className="h-10 w-full rounded-md bg-muted" />
        </div>
        <div className="grid gap-2">
          <div className="h-4 w-16 rounded bg-muted" />
          <div className="h-10 w-full rounded-md bg-muted" />
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <div className="h-4 w-16 rounded bg-muted" />
          <div className="h-10 w-full rounded-md bg-muted" />
        </div>
        <div className="grid gap-2">
          <div className="h-4 w-20 rounded bg-muted" />
          <div className="h-10 w-full rounded-md bg-muted" />
        </div>
      </div>
      <div className="grid gap-2">
        <div className="h-4 w-20 rounded bg-muted" />
        <div className="h-32 w-full rounded-md bg-muted" />
      </div>
      <div className="grid gap-2">
        <div className="h-4 w-24 rounded bg-muted" />
        <div className="h-10 w-full rounded-md bg-muted" />
      </div>
    </div>
  )
}

/**
 * Defers the form bundle (zod, react-hook-form, Turnstile) until the contact
 * section is close to the viewport. The dedicated contact page loads the form
 * immediately, so this only affects the long marketing page.
 */
export function DeferredContactForm() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [shouldLoad, setShouldLoad] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    if (typeof window.IntersectionObserver !== 'function') {
      const timeout = window.setTimeout(() => setShouldLoad(true), 0)
      return () => window.clearTimeout(timeout)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShouldLoad(true)
          observer.disconnect()
        }
      },
      { rootMargin: '800px 0px' }
    )

    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={containerRef} aria-busy={!shouldLoad}>
      {shouldLoad ? <ContactForm /> : <ContactFormSkeleton />}
      {!shouldLoad && <p className="sr-only">Loading contact form.</p>}
      <noscript>
        <style>{`.contact-form-skeleton{display:none}`}</style>
        <p className="text-sm leading-6 text-muted-foreground">
          This form needs JavaScript. Please{' '}
          <a
            href="/contact"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            open the contact page
          </a>{' '}
          or call +1 (804) 326-4040.
        </p>
      </noscript>
    </div>
  )
}
