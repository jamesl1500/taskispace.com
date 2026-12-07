'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { buttonClasses } from '@/components/marketing/buttons'

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-paper px-5 text-center text-ink">
      <h1 className="font-display text-4xl font-bold">Something went sideways.</h1>
      <p className="mt-3 max-w-md text-lg text-ink-soft">An unexpected error occurred. You can try again, or head back home.</p>
      {error.digest && <p className="mt-2 text-xs text-ink-soft">Reference: {error.digest}</p>}
      <div className="mt-8 flex gap-3">
        <button type="button" onClick={reset} className={buttonClasses('primary')}>
          Try again
        </button>
        <Link href="/" className={buttonClasses('secondary')}>
          Home
        </Link>
      </div>
    </div>
  )
}
