import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#101828' }}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <g transform="rotate(-24 32 32)">
            <ellipse cx="32" cy="32" rx="25" ry="10.5" fill="none" stroke="#FF5B3A" strokeWidth="3" strokeLinecap="round" strokeDasharray="108 30" strokeDashoffset="-14" />
          </g>
          <path d="M19.5 33.5l8.5 8.5L45 22.5" fill="none" stroke="#FAF7F2" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50.5" cy="20.5" r="4.6" fill="#2DD4A7" />
        </svg>
      </div>
    ),
    { ...size }
  )
}
