import type { ReactNode } from 'react'
import { Logo } from '@/components/brand/Logo'
import SiteFooter from '@/components/marketing/SiteFooter'
import AttributionCapture from '@/components/marketing/AttributionCapture'

/** Distraction-free layout for conversion landing pages: logo only, no nav. */
export default function FunnelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen overflow-x-clip bg-paper font-sans text-ink">
      <AttributionCapture />
      <header className="mx-auto flex h-16 max-w-6xl items-center px-5">
        <Logo />
      </header>
      <main id="main-content">{children}</main>
      <SiteFooter />
    </div>
  )
}
