'use client'

import { useEffect, useRef } from 'react'

type TurnstileWidgetProps = {
  siteKey: string
  onVerify: (token: string) => void
  resetSignal?: number
}

export function TurnstileWidget({ siteKey, onVerify, resetSignal = 0 }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetRef = useRef<string | null>(null)
  const verifyRef = useRef(onVerify)

  useEffect(() => {
    verifyRef.current = onVerify
  }, [onVerify])

  useEffect(() => {
    let cancelled = false
    const container = containerRef.current
    if (!container) return

    const render = () => {
      if (cancelled || !containerRef.current || !window.turnstile || widgetRef.current) return
      widgetRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: 'auto',
        appearance: 'always',
        callback: (token) => verifyRef.current(token),
        'expired-callback': () => verifyRef.current(''),
        'error-callback': () => verifyRef.current(''),
      })
    }

    if (window.turnstile) {
      render()
    } else {
      const existing = document.querySelector<HTMLScriptElement>('script[data-rmc-turnstile]')
      if (existing) {
        existing.addEventListener('load', render)
      } else {
        const script = document.createElement('script')
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        script.async = true
        script.defer = true
        script.dataset.rmcTurnstile = 'true'
        script.addEventListener('load', render)
        document.head.appendChild(script)
      }
    }

    return () => {
      cancelled = true
      if (widgetRef.current && window.turnstile) {
        window.turnstile.remove(widgetRef.current)
        widgetRef.current = null
      }
    }
  }, [siteKey])

  useEffect(() => {
    if (resetSignal > 0 && widgetRef.current && window.turnstile) {
      window.turnstile.reset(widgetRef.current)
    }
  }, [resetSignal])

  return <div ref={containerRef} className="turnstile-widget" />
}
