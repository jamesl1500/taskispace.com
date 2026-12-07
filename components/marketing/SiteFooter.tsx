import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'
import { FOOTER_NAV, SITE } from '@/lib/marketing/site'

export default function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-ink text-paper">
      <div aria-hidden className="flow-line rounded-none" />
      <div className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo inverted />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/70">{SITE.tagline}</p>
          </div>

          {Object.entries(FOOTER_NAV).map(([heading, links]) => (
            <nav key={heading} aria-label={heading}>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-paper/50">{heading}</h2>
              <ul className="mt-4 space-y-3">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-paper/80 transition-colors hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mint"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-paper/15 pt-8 text-sm text-paper/70 md:flex-row md:items-center">
          <p>© {year} {SITE.name}. All rights reserved.</p>
          <p>
            Created by{' '}
            <a
              href={SITE.creator.url}
              target="_blank"
              rel="noopener"
              className="font-semibold text-paper underline decoration-signal decoration-2 underline-offset-4 transition-colors hover:text-mint focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mint"
            >
              {SITE.creator.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
