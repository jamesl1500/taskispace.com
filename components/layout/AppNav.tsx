'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CheckSquare, Briefcase, Home, MessageSquare, Menu, Users, ChevronDown, Bot } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

export const APP_NAV = [
  { title: 'Workspaces', href: '/workspaces', icon: Briefcase },
  { title: 'Tasks', href: '/tasks', icon: CheckSquare },
  { title: 'Timeline', href: '/timeline', icon: Home },
  { title: 'Friends', href: '/friends', icon: Users },
  { title: 'Conversations', href: '/conversations', icon: MessageSquare },
  { title: 'Jarvis', href: '/jarvis', icon: Bot },
] as const

/** The first links sit in the header as pills; the rest live in a "More" dropdown. */
const PRIMARY_COUNT = 3
const PRIMARY_NAV = APP_NAV.slice(0, PRIMARY_COUNT)
const MORE_NAV = APP_NAV.slice(PRIMARY_COUNT)

function isActive(pathname: string | null, href: string) {
  return pathname === href || !!pathname?.startsWith(href + '/')
}

/** Primary navigation for the signed-in app: pills in the header on wide screens, a menu on small ones. */
export function AppNav() {
  const pathname = usePathname()

  return (
    <>
      <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
        {PRIMARY_NAV.map((item) => {
          const active = isActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
                active ? 'bg-ink text-paper shadow-[0_8px_20px_-10px_rgba(16,24,40,0.6)]' : 'text-ink-soft hover:bg-ink/5 hover:text-ink'
              )}
            >
              {item.title}
            </Link>
          )
        })}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors data-[state=open]:bg-ink/5',
                MORE_NAV.some((i) => isActive(pathname, i.href)) ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-ink/5 hover:text-ink'
              )}
            >
              More
              <ChevronDown className="size-3.5" aria-hidden="true" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" sideOffset={10} className="w-52 rounded-2xl border-ink/10 p-1.5">
            {MORE_NAV.map((item) => (
              <DropdownMenuItem key={item.href} asChild className="rounded-xl">
                <Link href={item.href} className={cn(isActive(pathname, item.href) && 'bg-ink/5 font-semibold')}>
                  <item.icon className="mr-2 size-4" />
                  {item.title}
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </nav>

      <div className="lg:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Open navigation"
              className="inline-flex size-9 items-center justify-center rounded-full border border-ink/10 bg-white/70 text-ink hover:bg-white"
            >
              <Menu className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" sideOffset={10} className="w-52 rounded-2xl border-ink/10 p-1.5">
            {APP_NAV.map((item) => (
              <DropdownMenuItem key={item.href} asChild className="rounded-xl">
                <Link href={item.href} className={cn(isActive(pathname, item.href) && 'bg-ink/5 font-semibold')}>
                  <item.icon className="mr-2 size-4" />
                  {item.title}
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  )
}
