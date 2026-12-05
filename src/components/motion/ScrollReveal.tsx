'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

const READY_ATTR = 'data-reveal-ready'
const OBSERVED_ATTR = 'data-reveal-observed'
const REVEAL_CLASS = 'is-revealed'
const REVEAL_SELECTOR = '[data-reveal]'
const GROUP_SELECTOR = '[data-reveal-group]'
const STAGGER_STEP_MS = 70
const MAX_STAGGER_INDEX = 5

/**
 * Applies staggered transition delays within each reveal group.
 * Delays are assigned once per element so rerenders do not reset them.
 */
function applyStaggerDelays() {
  document.querySelectorAll<HTMLElement>(GROUP_SELECTOR).forEach((group) => {
    const items = group.querySelectorAll<HTMLElement>(REVEAL_SELECTOR)

    items.forEach((item, index) => {
      if (item.style.getPropertyValue('--reveal-delay')) return
      const stagger = Math.min(index, MAX_STAGGER_INDEX) * STAGGER_STEP_MS
      item.style.setProperty('--reveal-delay', `${stagger}ms`)
    })
  })
}

/**
 * Single IntersectionObserver for every element marked with `data-reveal`.
 *
 * Content is visible by default. The inline bootstrap in the root layout adds
 * `data-reveal-ready` only when animation is supported, and a watchdog removes
 * it again if this component never starts, so a failure can never hide content
 * permanently. Revealed elements are unobserved and stay visible.
 */
export function ScrollReveal() {
  const pathname = usePathname()

  useEffect(() => {
    const root = document.documentElement
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let observer: IntersectionObserver | null = null
    let mutations: MutationObserver | null = null
    let scanFrame = 0

    const revealAll = () => {
      root.removeAttribute(READY_ATTR)
      document.querySelectorAll<HTMLElement>(`.${REVEAL_CLASS}`).forEach((element) => {
        element.classList.remove(REVEAL_CLASS)
      })
    }

    const stop = () => {
      if (scanFrame) {
        window.cancelAnimationFrame(scanFrame)
        scanFrame = 0
      }
      observer?.disconnect()
      observer = null
      mutations?.disconnect()
      mutations = null
      root.removeAttribute(OBSERVED_ATTR)
    }

    const scan = () => {
      if (!observer) return

      applyStaggerDelays()

      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((element) => {
        if (element.classList.contains(REVEAL_CLASS)) return
        observer?.observe(element)
      })
    }

    const scheduleScan = () => {
      if (scanFrame) return
      scanFrame = window.requestAnimationFrame(() => {
        scanFrame = 0
        scan()
      })
    }

    const start = () => {
      stop()

      if (motionQuery.matches || !('IntersectionObserver' in window)) {
        revealAll()
        return
      }

      try {
        observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return
              entry.target.classList.add(REVEAL_CLASS)
              observer?.unobserve(entry.target)
            })
          },
          { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
        )

        root.setAttribute(READY_ATTR, 'true')
        root.setAttribute(OBSERVED_ATTR, 'true')
        scan()

        const main = document.getElementById('main')
        if (main) {
          mutations = new MutationObserver(scheduleScan)
          mutations.observe(main, { childList: true, subtree: true })
        }
      } catch {
        revealAll()
        stop()
      }
    }

    start()

    const onMotionPreferenceChange = () => start()
    motionQuery.addEventListener?.('change', onMotionPreferenceChange)

    return () => {
      motionQuery.removeEventListener?.('change', onMotionPreferenceChange)
      stop()
    }
  }, [pathname])

  return null
}
