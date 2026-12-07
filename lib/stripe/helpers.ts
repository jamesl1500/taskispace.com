/**
 * Pure helpers for reading Stripe objects. Stripe's current API reports billing
 * periods on subscription items and the invoice's subscription under
 * `invoice.parent`; older shapes are still honoured so events created under an
 * earlier API version keep working.
 */
import type Stripe from 'stripe'

export type BillingPeriod = 'monthly' | 'yearly'

const toIso = (seconds: unknown): string | null =>
  typeof seconds === 'number' ? new Date(seconds * 1000).toISOString() : null

export function periodFromSubscription(subscription: Stripe.Subscription): {
  start: string | null
  end: string | null
} {
  const item = subscription.items?.data?.[0]
  const legacy = subscription as unknown as { current_period_start?: unknown; current_period_end?: unknown }
  return {
    start: toIso(item?.current_period_start ?? legacy.current_period_start),
    end: toIso(item?.current_period_end ?? legacy.current_period_end),
  }
}

export function subscriptionIdFromInvoice(invoice: Stripe.Invoice): string | null {
  const ref = invoice.parent?.subscription_details?.subscription
  if (ref) return typeof ref === 'string' ? ref : ref.id
  const legacy = (invoice as unknown as { subscription?: string | { id: string } | null }).subscription
  if (!legacy) return null
  return typeof legacy === 'string' ? legacy : legacy.id
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** A plan reference is either a row id (uuid) or a plan name such as "pro". */
export function isPlanId(ref: string): boolean {
  return UUID.test(ref)
}

/**
 * Price ids from the environment win over the database columns, so a deploy
 * can be pointed at test or live prices without touching the database.
 */
export function resolvePriceId(
  plan: { name: string; stripe_price_id_monthly: string | null; stripe_price_id_yearly: string | null },
  period: BillingPeriod,
  env: Record<string, string | undefined> = process.env
): string | null {
  const suffix = period === 'monthly' ? 'MONTHLY' : 'YEARLY'
  const fromEnv = env[`STRIPE_PRICE_ID_${plan.name.toUpperCase()}_${suffix}`]?.trim()
  if (fromEnv) return fromEnv
  return (period === 'monthly' ? plan.stripe_price_id_monthly : plan.stripe_price_id_yearly) || null
}
