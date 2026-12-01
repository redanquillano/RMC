import { ImageResponse } from 'next/og'
import { SITE } from '@/lib/site'

export const alt = `${SITE.name} — ${SITE.tagline}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          padding: '72px 84px',
          background: '#0b0c0e',
          color: '#ece8df',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 58,
              height: 58,
              border: '1px solid #c9a96a',
              borderRadius: '0.75rem',
              color: '#c9a96a',
              fontSize: 19,
              fontWeight: 600,
              letterSpacing: 2,
            }}
          >
            RMC
          </div>
          <div
            style={{
              fontSize: 15,
              letterSpacing: 4,
              textTransform: 'uppercase',
              color: '#c9a96a',
            }}
          >
            {SITE.name}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div
            style={{
              fontSize: 72,
              fontWeight: 600,
              lineHeight: 1.05,
              letterSpacing: -1.5,
              maxWidth: 940,
            }}
          >
            {SITE.tagline}
          </div>
          <div style={{ fontSize: 24, color: '#9a968c', maxWidth: 820, lineHeight: 1.5 }}>
            Acquisition support · Medical professional services · Human resources · Information
            technology · Program management
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(236,232,223,.22)',
            paddingTop: 24,
            fontSize: 18,
            color: '#9a968c',
          }}
        >
          <span>rokumanagement.com</span>
          <span style={{ color: '#c9a96a' }}>{SITE.phone}</span>
        </div>
      </div>
    ),
    size
  )
}
