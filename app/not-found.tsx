import type { Metadata } from 'next'
import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'
import { buttonClasses } from '@/components/marketing/buttons'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-5 text-center text-ink">
      <Logo />
      <p className="mt-12 font-display text-8xl font-extrabold text-signal">404</p>
      <h1 className="mt-4 font-display text-4xl font-bold">This task wandered out of orbit.</h1>
      <p className="mt-3 max-w-md text-lg text-ink-soft">The page you’re looking for doesn’t exist or has moved.</p>
      <Link href="/" className={buttonClasses('primary', 'mt-10')}>
        Back to home
      </Link>
    </div>
  )
}
