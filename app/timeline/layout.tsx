import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import TimelineShell from '@/components/layout/TimelineShell'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default function TimelineLayout({ children }: { children: ReactNode }) {
  return <TimelineShell>{children}</TimelineShell>
}
