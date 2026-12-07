import { ReactNode } from "react"
import Link from "next/link"
import { Logo } from "@/components/brand/Logo"

interface AuthLayoutProps {
  children: ReactNode
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-paper text-ink auth-page">
      <div className="min-h-screen flex flex-col lg:flex-row">
        {/* Brand panel */}
        <aside className="relative hidden lg:flex lg:w-1/2 flex-col justify-between overflow-hidden bg-ink p-12 text-paper">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full border-[3px] border-signal/70"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-16 size-64 rounded-full bg-orbit/40 blur-3xl"
          />
          <Logo inverted />
          <div className="relative max-w-md">
            <h2 className="font-display text-5xl font-bold leading-[1.05] tracking-tight">
              Get things done with people who&apos;ll <span className="text-signal">nudge</span> you.
            </h2>
            <p className="mt-6 text-lg text-paper/75">
              Tasks, workspaces and a friendly AI planner, with the accountability that makes plans actually happen.
            </p>
          </div>
          <Link
            href="/"
            className="relative w-fit rounded-full border-2 border-paper/40 px-5 py-2 text-sm font-semibold text-paper transition hover:border-signal hover:text-signal"
          >
            &larr; Back to home
          </Link>
        </aside>

        {/* Form */}
        <main id="main-content" className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>
    </div>
  )
}
