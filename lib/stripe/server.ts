import Stripe from 'stripe'

let client: Stripe | null = null

/**
 * Lazily-created server Stripe client. Creating it on first use (rather than at
 * import time) means builds and tests never need a real key, and a missing key
 * produces a clear error at the point of use.
 */
export function getStripe(): Stripe {
  if (client) return client
  const key = process.env.STRIPE_SECRET_KEY?.trim()
  if (!key) {
    throw new Error('STRIPE_SECRET_KEY is not set')
  }
  client = new Stripe(key, { appInfo: { name: 'Kanbanflo' } })
  return client
}

export function getWebhookSecret(): string {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim()
  if (!secret) {
    throw new Error('STRIPE_WEBHOOK_SECRET is not set')
  }
  return secret
}
