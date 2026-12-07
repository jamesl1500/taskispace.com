'use client'

import { Suspense, useCallback } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from '@stripe/react-stripe-js'
import { getStripePromise } from '@/lib/stripe/client'

function CheckoutInner() {
  const router = useRouter()
  const params = useSearchParams()
  const period = params.get('period') === 'yearly' ? 'yearly' : 'monthly'
  const stripePromise = getStripePromise()

  const fetchClientSecret = useCallback(async () => {
    const response = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planId: 'pro', billingPeriod: period, embedded: true }),
    })

    // Not signed in yet: sign up first, then come back to pricing.
    if (response.status === 401) {
      router.replace('/auth/signup?plan=pro')
      throw new Error('Sign in required')
    }

    const data = await response.json()
    if (!response.ok || !data.clientSecret) {
      throw new Error(data.error || 'Could not start checkout')
    }
    return data.clientSecret as string
  }, [period, router])

  if (!stripePromise) {
    return (
      <div className="mx-auto max-w-xl p-10 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">Checkout isn&apos;t available right now</h1>
        <p className="mt-3 text-ink-soft">Payments haven&apos;t been configured for this environment yet.</p>
        <Link href="/pricing" className="mt-6 inline-block font-semibold text-signal-deep underline">
          Back to pricing
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 font-display text-3xl font-bold text-ink">
        Upgrade to Pro <span className="text-ink-soft">· {period === 'yearly' ? 'billed yearly' : 'billed monthly'}</span>
      </h1>
      <div className="rounded-3xl border-2 border-ink bg-white p-2">
        <EmbeddedCheckoutProvider stripe={stripePromise} options={{ fetchClientSecret }}>
          <EmbeddedCheckout />
        </EmbeddedCheckoutProvider>
      </div>
      <p className="mt-4 text-center text-sm text-ink-soft">
        Payments are processed securely by Stripe. Cancel any time from your settings.
      </p>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-ink-soft">Loading checkout…</div>}>
      <CheckoutInner />
    </Suspense>
  )
}
