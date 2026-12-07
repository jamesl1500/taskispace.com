import { describe, it, expect } from 'vitest'
import type Stripe from 'stripe'
import { isPlanId, periodFromSubscription, resolvePriceId, subscriptionIdFromInvoice } from '@/lib/stripe/helpers'

const sub = (extra: Record<string, unknown>) => extra as unknown as Stripe.Subscription
const invoice = (extra: Record<string, unknown>) => extra as unknown as Stripe.Invoice

describe('stripe/helpers', () => {
  describe('periodFromSubscription', () => {
    it('reads the billing period from the subscription item (current API)', () => {
      const out = periodFromSubscription(sub({ items: { data: [{ current_period_start: 1_700_000_000, current_period_end: 1_702_592_000 }] } }))
      expect(out.start).toBe(new Date(1_700_000_000 * 1000).toISOString())
      expect(out.end).toBe(new Date(1_702_592_000 * 1000).toISOString())
    })

    it('falls back to top-level fields from older API versions', () => {
      const out = periodFromSubscription(sub({ items: { data: [] }, current_period_start: 1_600_000_000, current_period_end: 1_600_100_000 }))
      expect(out.start).toBe(new Date(1_600_000_000 * 1000).toISOString())
    })

    it('returns nulls when no period is present', () => {
      expect(periodFromSubscription(sub({ items: { data: [] } }))).toEqual({ start: null, end: null })
    })
  })

  describe('subscriptionIdFromInvoice', () => {
    it('reads invoice.parent.subscription_details (current API)', () => {
      expect(subscriptionIdFromInvoice(invoice({ parent: { subscription_details: { subscription: 'sub_1' } } }))).toBe('sub_1')
    })

    it('accepts an expanded subscription object and the legacy field', () => {
      expect(subscriptionIdFromInvoice(invoice({ parent: { subscription_details: { subscription: { id: 'sub_2' } } } }))).toBe('sub_2')
      expect(subscriptionIdFromInvoice(invoice({ parent: null, subscription: 'sub_3' }))).toBe('sub_3')
    })

    it('returns null for one-off invoices', () => {
      expect(subscriptionIdFromInvoice(invoice({ parent: null }))).toBeNull()
    })
  })

  describe('resolvePriceId', () => {
    const plan = { name: 'pro', stripe_price_id_monthly: 'price_db_m', stripe_price_id_yearly: null }

    it('prefers environment price ids over the database', () => {
      expect(resolvePriceId(plan, 'monthly', { STRIPE_PRICE_ID_PRO_MONTHLY: 'price_env_m' })).toBe('price_env_m')
    })

    it('falls back to the database column', () => {
      expect(resolvePriceId(plan, 'monthly', {})).toBe('price_db_m')
    })

    it('returns null when neither is configured', () => {
      expect(resolvePriceId(plan, 'yearly', {})).toBeNull()
    })
  })

  it('distinguishes plan uuids from plan names', () => {
    expect(isPlanId('3f2504e0-4f89-41d3-9a0c-0305e82c3301')).toBe(true)
    expect(isPlanId('pro')).toBe(false)
  })
})
