import { ImageResponse } from 'next/og'
import { SITE } from './site'

export const OG_SIZE = { width: 1200, height: 630 } as const

function Mark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <rect width="64" height="64" rx="18" fill="#101828" />
      <g transform="rotate(-24 32 32)">
        <ellipse cx="32" cy="32" rx="25" ry="10.5" fill="none" stroke="#FF5B3A" strokeWidth="3" strokeLinecap="round" strokeDasharray="108 30" strokeDashoffset="-14" />
      </g>
      <path d="M19.5 33.5l8.5 8.5L45 22.5" fill="none" stroke="#FAF7F2" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="50.5" cy="20.5" r="4.6" fill="#2DD4A7" />
    </svg>
  )
}

export function renderOgImage(headline: string = SITE.tagline, kicker: string = 'The Kanban board with nudges') {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: '#FAF7F2',
          color: '#101828',
          fontFamily: 'sans-serif',
          border: '14px solid #101828',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Mark size={84} />
          <div style={{ display: 'flex', fontSize: 52, fontWeight: 800, letterSpacing: -1 }}>
            Kanban<span style={{ color: '#FF5B3A' }}>flo</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', fontSize: 28, fontWeight: 700, color: '#5B4BFF', textTransform: 'uppercase', letterSpacing: 4 }}>{kicker}</div>
          <div style={{ display: 'flex', fontSize: 84, fontWeight: 800, lineHeight: 1.04, letterSpacing: -2, maxWidth: 1000 }}>{headline}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28, fontWeight: 600, color: '#344054' }}>
          <span>kanbanflo.com</span>
          <span>Created by Foundry Frame</span>
        </div>
      </div>
    ),
    { ...OG_SIZE }
  )
}
