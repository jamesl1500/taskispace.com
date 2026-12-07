'use client'

import { useState } from 'react'
import { isStripeConfigured } from '@/lib/stripe/client'
import { useRouter } from 'next/navigation'
import { Check, Zap } from 'lucide-react'
import { toast } from 'sonner'
import { buttonClasses } from '@/components/marketing/buttons'
import { PLAN_FEATURES, PRICING } from '@/lib/marketing/content'
import { track } from '@/lib/marketing/attribution'
import { cn } from '@/lib/utils'

type Period = 'monthly' | 'yearly'

export default function PricingTable() {
  const router = useRouter()
  const [period, setPeriod] = useState<Period>('monthly')
  const [loading, setLoading] = useState(false)

  const upgrade = async () => {
    track('checkout_start', { plan: 'pro', period })

    // With a publishable key, pay on our own embedded checkout page.
    if (isStripeConfigured) {
      router.push(`/checkout?period=${period}`)
      return
    }

    // Otherwise fall back to Stripe's hosted checkout page.
    setLoading(true)
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: 'pro', billingPeriod: period }),
      })

      // Visitors who aren't signed in yet go through signup first.
      if (response.status === 401) {
        router.push('/auth/signup?plan=pro')
        return
      }

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Failed to start checkout')
      if (data.url) window.location.href = data.url
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to start checkout')
    } finally {
      setLoading(false)
    }
  }

  const proPrice = period === 'monthly' ? PRICING.pro.monthly : PRICING.pro.yearly

  return (
    <div>
      <div role="group" aria-label="Billing period" className="mx-auto flex w-fit rounded-full border-2 border-ink bg-white p-1">
        {(['monthly', 'yearly'] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={period === value}
            onClick={() => setPeriod(value)}
            className={cn(
              'rounded-full px-6 py-2 text-sm font-semibold capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orbit',
              period === value ? 'bg-ink text-paper' : 'text-ink hover:bg-ink/5'
            )}
          >
            {value}
          </button>
        ))}
      </div>

      <div className="mx-auto mt-12 grid max-w-4xl gap-8 md:grid-cols-2">
        {/* Free */}
        <section aria-labelledby="plan-free" className="flex flex-col rounded-3xl border-2 border-ink bg-white p-8">
          <h2 id="plan-free" className="font-display text-3xl font-bold">Free</h2>
          <p className="mt-1 text-ink-soft">For getting started and staying accountable.</p>
          <p className="mt-6 font-display text-6xl font-extrabold">
            $0<span className="text-lg font-semibold text-ink-soft"> forever</span>
          </p>
          <ul className="mt-8 flex-1 space-y-3">
            {PLAN_FEATURES.free.map((feature) => (
              <li key={feature} className="flex items-start gap-3">
                <Check aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-mint" strokeWidth={3} />
                <span className="text-ink-soft">{feature}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={buttonClasses('secondary', 'mt-10 w-full')}
            onClick={() => {
              track('cta_click', { location: 'pricing-free' })
              router.push('/start')
            }}
          >
            Start free
          </button>
        </section>

        {/* Pro */}
        <section
          aria-labelledby="plan-pro"
          className="relative flex flex-col rounded-3xl border-2 border-ink bg-ink p-8 text-paper shadow-[10px_10px_0_0_#ff5b3a]"
        >
          <span className="absolute -top-4 left-8 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-signal px-4 py-1 text-sm font-bold text-ink">
            <Zap aria-hidden className="h-4 w-4" /> Most popular
          </span>
          <h2 id="plan-pro" className="font-display text-3xl font-bold">Pro</h2>
          <p className="mt-1 text-paper/70">For power users and teams.</p>
          <p className="mt-6 font-display text-6xl font-extrabold">
            ${proPrice}
            <span className="text-lg font-semibold text-paper/70"> / {period === 'monthly' ? 'month' : 'year'}</span>
          </p>
          <ul className="mt-8 flex-1 space-y-3">
            {PLAN_FEATURES.pro.map((feature) => (
              <li key={feature} className="flex items-start gap-3">
                <Check aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-mint" strokeWidth={3} />
                <span className="text-paper/85">{feature}</span>
              </li>
            ))}
          </ul>
          <button type="button" onClick={upgrade} disabled={loading} className={buttonClasses('primary', 'mt-10 w-full disabled:opacity-60')}>
            {loading ? 'Starting checkout…' : 'Upgrade to Pro'}
          </button>
        </section>
      </div>
    </div>
  )
}
