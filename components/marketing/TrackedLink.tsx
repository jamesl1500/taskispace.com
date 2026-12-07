'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'
import { track } from '@/lib/marketing/attribution'

type Props = ComponentProps<typeof Link> & {
  /** Event name sent to analytics on click. */
  event?: string
  /** Where on the page this link lives, e.g. "hero", "pricing-pro". */
  location: string
}

/** next/link that reports CTA clicks to analytics. */
export default function TrackedLink({ event = 'cta_click', location, onClick, ...props }: Props) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        track(event, { location, href: typeof props.href === 'string' ? props.href : String(props.href) })
        onClick?.(e)
      }}
    />
  )
}
