import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'
import { SITE } from '@/lib/marketing/site'

const LINKS = [
  { label: 'Pricing', href: '/pricing' },
  { label: 'Features', href: '/features' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
]

/** Slim footer for the signed-in app. The full marketing footer lives on the public site. */
export default function AppFooter() {
  return (
    <footer className="mt-12 border-t border-ink/10 bg-white/50 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 text-sm text-ink-soft md:flex-row">
        <div className="flex flex-col items-center gap-3 md:flex-row md:gap-6">
          <Logo size={24} />
          <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="font-medium text-ink transition-colors hover:text-signal-deep">
              {link.label}
            </Link>
          ))}
        </nav>

        <p>
          Created by{' '}
          <a
            href={SITE.creator.url}
            target="_blank"
            rel="noopener"
            className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4 transition-colors hover:text-orbit"
          >
            {SITE.creator.name}
          </a>
        </p>
      </div>
    </footer>
  )
}
