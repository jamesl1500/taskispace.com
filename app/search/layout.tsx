import type { Metadata } from 'next'
import type { ReactNode } from 'react'

// Signed-in and account surfaces stay out of search indexes.
export const metadata: Metadata = { robots: { index: false, follow: false } }

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
