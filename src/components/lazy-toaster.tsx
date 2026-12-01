'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const Toaster = dynamic(() => import('@/components/ui/sonner').then((module) => module.Toaster), {
  ssr: false,
})

/**
 * Sonner is only needed after an interaction that can produce a toast. Keeping
 * it out of the initial bundle avoids parsing it on first paint.
 */
export function LazyToaster() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (ready) return

    const activate = () => setReady(true)
    const events = ['pointerdown', 'keydown', 'touchstart'] as const

    for (const event of events) {
      window.addEventListener(event, activate, { once: true })
    }

    return () => {
      for (const event of events) {
        window.removeEventListener(event, activate)
      }
    }
  }, [ready])

  if (!ready) return null

  return <Toaster position="top-center" richColors closeButton />
}
