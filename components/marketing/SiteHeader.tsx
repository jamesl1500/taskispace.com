'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import TrackedLink from '@/components/marketing/TrackedLink'
import { buttonClasses } from '@/components/marketing/buttons'
import { PRIMARY_NAV } from '@/lib/marketing/site'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

export default function SiteHeader() {
  const pathname = usePathname()
  const { user, loading } = useAuth()
  const [open, setOpen] = useState(false)

  // Close the mobile menu on navigation and Escape
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const signedIn = !loading && !!user

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {PRIMARY_NAV.map((link) => {
            const active = pathname === link.href || (link.href.startsWith('/for/') && pathname.startsWith('/for/'))
            return (
              <TrackedLink
                key={link.href}
                href={link.href}
                location="header-nav"
                event="nav_click"
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink',
                  active && 'bg-ink/5 text-ink'
                )}
              >
                {link.label}
              </TrackedLink>
            )
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {signedIn ? (
            <TrackedLink href="/timeline" location="header" className={buttonClasses('dark', 'px-5 py-2 text-sm')}>
              Open Kanbanflo
            </TrackedLink>
          ) : (
            <>
              <TrackedLink href="/auth/login" location="header" className={buttonClasses('ghost', 'px-4 py-2 text-sm')}>
                Log in
              </TrackedLink>
              <TrackedLink href="/start" location="header" className={buttonClasses('primary', 'px-5 py-2 text-sm shadow-[0_10px_24px_-10px_rgba(16,24,40,0.45)] hover:shadow-[0_10px_24px_-10px_rgba(16,24,40,0.45)]')}>
                Start free
              </TrackedLink>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-ink/5 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-ink/10 bg-paper px-5 pb-6 pt-3 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col">
            {PRIMARY_NAV.map((link) => (
              <TrackedLink
                key={link.href}
                href={link.href}
                location="mobile-nav"
                event="nav_click"
                className="rounded-lg px-2 py-3 text-lg font-medium text-ink hover:bg-ink/5"
              >
                {link.label}
              </TrackedLink>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-3">
            {signedIn ? (
              <TrackedLink href="/timeline" location="mobile-menu" className={buttonClasses('dark')}>
                Open Kanbanflo
              </TrackedLink>
            ) : (
              <>
                <TrackedLink href="/start" location="mobile-menu" className={buttonClasses('primary')}>
                  Start free
                </TrackedLink>
                <TrackedLink href="/auth/login" location="mobile-menu" className={buttonClasses('secondary')}>
                  Log in
                </TrackedLink>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
