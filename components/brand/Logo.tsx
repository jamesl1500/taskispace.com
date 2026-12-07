import Link from 'next/link'
import { cn } from '@/lib/utils'

interface LogoMarkProps {
  size?: number
  className?: string
  title?: string
}

/** The Kanbanflo mark: a check inside an orbit, with a satellite. */
export function LogoMark({ size = 32, className, title }: LogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <rect width="64" height="64" rx="18" fill="#101828" />
      <g transform="rotate(-24 32 32)">
        <ellipse
          cx="32"
          cy="32"
          rx="25"
          ry="10.5"
          fill="none"
          stroke="#FF5B3A"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="108 30"
          strokeDashoffset="-14"
        />
      </g>
      <path
        d="M19.5 33.5l8.5 8.5L45 22.5"
        fill="none"
        stroke="#FAF7F2"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="50.5" cy="20.5" r="4.6" fill="#2DD4A7" />
    </svg>
  )
}

interface LogoProps {
  href?: string | null
  size?: number
  className?: string
  /** Use on dark backgrounds. */
  inverted?: boolean
}

/** Mark + wordmark. Links home by default. */
export function Logo({ href = '/', size = 32, className, inverted }: LogoProps) {
  const content = (
    <>
      <LogoMark size={size} />
      <span
        className={cn(
          'font-display text-xl tracking-tight',
          inverted ? 'text-paper' : 'text-ink'
        )}
      >
        Kanban<span className={inverted ? 'text-signal' : 'text-signal-deep'}>flo</span>
      </span>
    </>
  )

  if (href === null) {
    return <span className={cn('inline-flex items-center gap-2.5', className)}>{content}</span>
  }

  return (
    <Link
      href={href}
      aria-label="Kanbanflo home"
      className={cn('inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orbit', className)}
    >
      {content}
    </Link>
  )
}
