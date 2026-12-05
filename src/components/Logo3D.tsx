'use client'

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import styles from './Logo3D.module.css'

const LAYER_COUNT = 14
const COMPACT_LAYER_COUNT = 8
const MAX_TILT = 12

type Logo3DProps = {
  variant?: 'default' | 'compact'
  className?: string
}

export function Logo3D({ variant = 'default', className }: Logo3DProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const rigRef = useRef<HTMLDivElement>(null)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [isActive, setIsActive] = useState(true)
  const compact = variant === 'compact'
  const instanceId = useId().replace(/:/g, '')
  const gradientOneId = `rmc-logo-g1-${instanceId}`
  const gradientTwoId = `rmc-logo-g2-${instanceId}`
  const frontId = `rmc-logo-front-${instanceId}`
  const edgeId = `rmc-logo-edge-${instanceId}`

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(media.matches)

    update()
    media.addEventListener?.('change', update)
    return () => media.removeEventListener?.('change', update)
  }, [])

  useEffect(() => {
    if (compact) return
    const stage = stageRef.current
    if (!stage || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(([entry]) => setIsActive(entry.isIntersecting), {
      threshold: 0.05,
    })
    observer.observe(stage)
    return () => observer.disconnect()
  }, [compact])

  useEffect(() => {
    if (compact) return
    const stage = stageRef.current
    const rig = rigRef.current
    if (!stage || !rig || reducedMotion) return

    if (window.matchMedia('(pointer: coarse)').matches) return
    if (window.matchMedia('(hover: none)').matches) return

    // Tilt only while the pointer is over the section that contains the logo.
    const tiltRoot = stage.closest<HTMLElement>('[data-logo-tilt-root]')
    if (!tiltRoot) return

    let frame = 0
    let targetX = 0
    let targetY = 0

    const render = () => {
      frame = 0
      rig.style.setProperty('--tilt-x', `${targetX.toFixed(2)}deg`)
      rig.style.setProperty('--tilt-y', `${targetY.toFixed(2)}deg`)
    }

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(render)
    }

    const reset = () => {
      targetX = 0
      targetY = 0
      schedule()
    }

    const onMove = (event: PointerEvent) => {
      if (!isActive) return
      const rect = tiltRoot.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return

      const normalizedX = (event.clientX - rect.left) / rect.width - 0.5
      const normalizedY = (event.clientY - rect.top) / rect.height - 0.5
      targetX = Math.max(-MAX_TILT, Math.min(MAX_TILT, -normalizedY * MAX_TILT))
      targetY = Math.max(-MAX_TILT, Math.min(MAX_TILT, normalizedX * MAX_TILT))
      schedule()
    }

    if (!isActive) reset()
    tiltRoot.addEventListener('pointermove', onMove, { passive: true })
    tiltRoot.addEventListener('pointerleave', reset)
    tiltRoot.addEventListener('pointercancel', reset)
    window.addEventListener('blur', reset)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      tiltRoot.removeEventListener('pointermove', onMove)
      tiltRoot.removeEventListener('pointerleave', reset)
      tiltRoot.removeEventListener('pointercancel', reset)
      window.removeEventListener('blur', reset)
      rig.style.setProperty('--tilt-x', '0deg')
      rig.style.setProperty('--tilt-y', '0deg')
    }
  }, [compact, isActive, reducedMotion])

  const layerCount = compact ? COMPACT_LAYER_COUNT : LAYER_COUNT
  const zStep = compact ? 0.9 : 3.2

  return (
    <div
      ref={stageRef}
      className={cn(styles.stage, compact && styles.compactStage, className)}
      data-active={isActive ? 'true' : 'false'}
      data-reduced={reducedMotion ? 'true' : 'false'}
      data-variant={variant}
      aria-hidden="true"
    >
      <svg className={styles.defs} width="0" height="0" focusable="false">
        <defs>
          <linearGradient
            id={gradientOneId}
            gradientUnits="userSpaceOnUse"
            x1="60"
            y1="60"
            x2="400"
            y2="470"
          >
            <stop offset="0" stopColor="#b07a2e" />
            <stop offset=".22" stopColor="#e9cc8c" />
            <stop offset=".38" stopColor="#f7ebcf" />
            <stop offset=".55" stopColor="#c8934a" />
            <stop offset=".8" stopColor="#e0b66c" />
            <stop offset="1" stopColor="#a8742c" />
          </linearGradient>
          <linearGradient
            id={gradientTwoId}
            gradientUnits="userSpaceOnUse"
            x1="494"
            y1="504"
            x2="154"
            y2="94"
          >
            <stop offset="0" stopColor="#b07a2e" />
            <stop offset=".22" stopColor="#e9cc8c" />
            <stop offset=".38" stopColor="#f7ebcf" />
            <stop offset=".55" stopColor="#c8934a" />
            <stop offset=".8" stopColor="#e0b66c" />
            <stop offset="1" stopColor="#a8742c" />
          </linearGradient>
          <symbol id={frontId} viewBox="0 0 540 552">
            <polygon
              fill={`url(#${gradientOneId})`}
              points="270,40 55,164 55,392 186,468 398,346 398,300 186,422 108,377 108,192 316,70"
            />
            <polygon
              fill={`url(#${gradientTwoId})`}
              points="284,525 499,401 499,173 368,97 156,219 156,265 368,143 446,188 446,373 238,497"
            />
            <polygon fill="#3f5f92" points="168,318 398,185 398,240 168,372" />
          </symbol>
          <symbol id={edgeId} viewBox="0 0 540 552">
            <polygon
              style={{ fill: 'var(--c)' }}
              points="270,40 55,164 55,392 186,468 398,346 398,300 186,422 108,377 108,192 316,70"
            />
            <polygon
              style={{ fill: 'var(--c)' }}
              points="284,525 499,401 499,173 368,97 156,219 156,265 368,143 446,188 446,373 238,497"
            />
            <polygon style={{ fill: 'var(--b)' }} points="168,318 398,185 398,240 168,372" />
          </symbol>
        </defs>
      </svg>

      <div className={compact ? styles.compactGlow : styles.glow} />
      <div ref={rigRef} className={cn(styles.rig, compact && styles.compactRig)}>
        <div className={compact ? styles.compactLayers : styles.float}>
          {compact || reducedMotion ? (
            <div className={compact ? styles.compactLayerStack : undefined}>
              {Array.from({ length: compact ? layerCount : 1 }, (_, index) => {
                const z = compact ? (index - (layerCount - 1) / 2) * zStep : 0
                const t = index / Math.max(layerCount - 1, 1)
                const isEdge = compact && (index === 0 || index === layerCount - 1)
                const style = {
                  transform: compact ? `translateZ(${z.toFixed(1)}px)` : undefined,
                  ...(isEdge
                    ? {}
                    : compact
                      ? {
                          '--c': `hsl(36 55% ${(16 + t * 24).toFixed(0)}%)`,
                          '--b': `hsl(218 40% ${(12 + t * 14).toFixed(0)}%)`,
                        }
                      : {}),
                } as CSSProperties

                return (
                  <svg
                    key={index}
                    className={styles.layer}
                    viewBox="0 0 540 552"
                    style={style}
                    focusable="false"
                  >
                    <use href={compact && !isEdge ? `#${edgeId}` : `#${frontId}`} />
                  </svg>
                )
              })}
            </div>
          ) : (
            <div className={styles.spin}>
              {Array.from({ length: LAYER_COUNT }, (_, index) => {
                const z = (index - (LAYER_COUNT - 1) / 2) * 3.2
                const t = index / (LAYER_COUNT - 1)
                const isEdge = index === 0 || index === LAYER_COUNT - 1
                const style = {
                  transform: `translateZ(${z.toFixed(1)}px)`,
                  ...(isEdge
                    ? {}
                    : {
                        '--c': `hsl(36 55% ${(16 + t * 24).toFixed(0)}%)`,
                        '--b': `hsl(218 40% ${(12 + t * 14).toFixed(0)}%)`,
                      }),
                } as CSSProperties

                return (
                  <svg
                    key={index}
                    className={styles.layer}
                    viewBox="0 0 540 552"
                    style={style}
                    focusable="false"
                  >
                    <use href={isEdge ? `#${frontId}` : `#${edgeId}`} />
                  </svg>
                )
              })}
            </div>
          )}
        </div>
      </div>
      {!compact && <div className={styles.shadow} />}
    </div>
  )
}
