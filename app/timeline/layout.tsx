'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

export default function TimelineLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  const tabs = [
    { name: 'Feed', href: '/timeline/feed' },
    { name: 'Dashboard', href: '/timeline/dashboard' },
    { name: 'Explore', href: '/timeline/explore' },
  ]

  return (
    <div className="min-h-screen bg-paper dark:bg-gray-950 dark:from-gray-950 dark:via-gray-950 dark:to-gray-950 p-6">
      {/* Timeline hero */}
      <div className="relative mb-8 overflow-hidden rounded-2xl border border-ink/10 bg-orbit text-white shadow-[0_24px_60px_-28px_rgba(16,24,40,0.30)]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full border-[3px] border-signal/80" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 left-10 size-48 rounded-full bg-mint/40 blur-2xl" />
        <div className="relative px-8 py-12 text-center">
          <h1 className="font-display mb-4 text-5xl tracking-tight">Timeline</h1>
          <p className="mx-auto max-w-2xl text-xl text-white/90">
            Stay connected with your community. Share updates, track progress, and discover what others are achieving.
          </p>
        </div>
      </div>

      {/* Timeline navigation */}
      <nav className="mb-8">
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl shadow-lg border border-ink/15 dark:border-gray-700 p-2">
          <ul className="flex justify-center space-x-2">
            {tabs.map((tab) => (
              <li key={tab.href}>
                <Link 
                  href={tab.href}
                  className={cn(
                    "block px-6 py-3 rounded-lg font-semibold transition-all duration-200",
                    pathname === tab.href 
                      ? "bg-signal text-ink hover:bg-signal-deep border border-ink/10 shadow-md" 
                      : "text-gray-600 dark:text-gray-300 hover:bg-paper-deep dark:hover:bg-gray-700 hover:text-orbit"
                  )}
                >
                  {tab.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto">
        {children}
      </div>
    </div>
  )
}
