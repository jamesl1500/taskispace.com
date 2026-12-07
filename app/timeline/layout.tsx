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
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
      <header className="mb-8">
        <p className="eyebrow mb-3">Community</p>
        <h1 className="font-display text-4xl text-ink sm:text-5xl">Timeline</h1>
        <p className="mt-2 max-w-2xl text-ink-soft">
          Stay connected with your community. Share updates, track progress, and discover what others are achieving.
        </p>
      </header>

      <nav aria-label="Timeline" className="mb-8">
        <ul className="inline-flex gap-1 rounded-full border border-ink/10 bg-white/70 p-1 backdrop-blur">
          {tabs.map((tab) => (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={pathname === tab.href ? 'page' : undefined}
                className={cn(
                  'block rounded-full px-5 py-1.5 text-sm font-medium transition-colors',
                  pathname === tab.href ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-ink/5 hover:text-ink'
                )}
              >
                {tab.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div>{children}</div>
    </div>
  )
}
