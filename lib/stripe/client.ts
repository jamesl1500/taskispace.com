import { loadStripe, type Stripe } from '@stripe/stripe-js'

/** The publishable key is safe to expose to the browser. */
export const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim() || ''

export const isStripeConfigured = STRIPE_PUBLISHABLE_KEY.startsWith('pk_')

let stripePromise: Promise<Stripe | null> | null = null

/** Browser Stripe.js instance, loaded once. Null when no publishable key is configured. */
export function getStripePromise(): Promise<Stripe | null> | null {
  if (!isStripeConfigured) return null
  stripePromise ??= loadStripe(STRIPE_PUBLISHABLE_KEY)
  return stripePromise
}
