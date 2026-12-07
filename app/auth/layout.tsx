import { ReactNode } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Logo } from "@/components/brand/Logo"
import type { Metadata } from "next"

export const metadata: Metadata = { robots: { index: false, follow: false } }

interface AuthLayoutProps {
  children: ReactNode
}

const AUTH_NAV = [
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
]

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="auth-page relative min-h-screen overflow-hidden bg-paper text-ink">
      {/* Pastel washes, the same family as the app. */}
      <div aria-hidden className="pointer-events-none absolute -left-32 -top-32 size-[34rem] rounded-full bg-orbit/15 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 left-1/3 size-[30rem] rounded-full bg-mint/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-24 top-1/4 size-[28rem] rounded-full bg-signal/15 blur-3xl" />
      <div aria-hidden className="mk-grain pointer-events-none absolute inset-0" />

      {/* Small navigation area */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 pt-5 sm:px-8">
        <Logo />
        <nav
          aria-label="Site"
          className="flex items-center gap-1 rounded-full border border-ink/10 bg-white/70 p-1 text-sm shadow-[0_18px_40px_-26px_rgba(16,24,40,0.25)] backdrop-blur"
        >
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink">
            <ArrowLeft aria-hidden className="size-3.5" /> Home
          </Link>
          {AUTH_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hidden rounded-full px-3 py-1.5 font-medium text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink sm:inline-block"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_28rem] lg:gap-20">
        {/* Brand copy */}
        <aside className="hidden lg:block">
          <p className="eyebrow">Kanbanflo</p>
          <h2 className="mt-5 max-w-lg font-display text-6xl leading-[1.04]">
            The Kanban board that <em>nudges you</em> to done.
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft">
            Drag cards across your board, with friends, teammates and a friendly AI planner keeping plans moving.
          </p>
          <div aria-hidden className="mt-10 flex max-w-xs gap-2">
            {["bg-signal", "bg-amber-400", "bg-mint", "bg-orbit"].map((c, i) => (
              <div key={c} className="flex-1 rounded-xl border border-ink/10 bg-white/70 p-2 backdrop-blur" style={{ transform: `translateY(${i % 2 ? 6 : 0}px)` }}>
                <div className={`mb-2 h-1.5 w-8 rounded-full ${c}`} />
                <div className="mb-1 h-6 rounded-md bg-ink/5" />
                <div className="h-4 rounded-md bg-ink/5" />
              </div>
            ))}
          </div>
        </aside>

        {/* Form */}
        <main id="main-content" className="mx-auto w-full max-w-md">
          {children}
        </main>
      </div>
    </div>
  )
}
