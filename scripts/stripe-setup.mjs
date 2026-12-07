#!/usr/bin/env node
/**
 * Creates (or finds) the Kanbanflo Pro product and its monthly/yearly prices in
 * your Stripe account, then prints the environment variables to set.
 *
 *   node --env-file=.env scripts/stripe-setup.mjs
 *
 * Re-running is safe: prices are found by lookup_key instead of duplicated.
 * Use a TEST-mode key (sk_test_...) first, then run again with the live key.
 */
import Stripe from 'stripe'

const key = process.env.STRIPE_SECRET_KEY?.trim()
if (!key) {
  console.error('STRIPE_SECRET_KEY is not set. Run: node --env-file=.env scripts/stripe-setup.mjs')
  process.exit(1)
}

const stripe = new Stripe(key, { appInfo: { name: 'Kanbanflo setup' } })
const mode = key.startsWith('sk_live') ? 'LIVE' : 'test'

const PRICES = [
  { lookup_key: 'kanbanflo_pro_monthly', unit_amount: 500, interval: 'month', env: 'STRIPE_PRICE_ID_PRO_MONTHLY' },
  { lookup_key: 'kanbanflo_pro_yearly', unit_amount: 6000, interval: 'year', env: 'STRIPE_PRICE_ID_PRO_YEARLY' },
]

async function findOrCreateProduct() {
  const found = await stripe.products.search({ query: "metadata['app']:'kanbanflo' AND active:'true'", limit: 1 })
  if (found.data[0]) return found.data[0]
  return stripe.products.create({
    name: 'Kanbanflo Pro',
    description: 'Unlimited boards, tasks and Jarvis AI conversations.',
    metadata: { app: 'kanbanflo' },
  })
}

console.log(`Stripe mode: ${mode}`)
const product = await findOrCreateProduct()
console.log(`Product: ${product.id}`)

const lines = []
for (const p of PRICES) {
  const existing = await stripe.prices.list({ lookup_keys: [p.lookup_key], active: true, limit: 1 })
  const price =
    existing.data[0] ??
    (await stripe.prices.create({
      product: product.id,
      currency: 'usd',
      unit_amount: p.unit_amount,
      recurring: { interval: p.interval },
      lookup_key: p.lookup_key,
    }))
  console.log(`${p.lookup_key}: ${price.id}${existing.data[0] ? ' (already existed)' : ' (created)'}`)
  lines.push(`${p.env}=${price.id}`)
}

console.log('\nAdd these to your environment (.env and your host):\n')
console.log(lines.join('\n'))
console.log('\nAlso set STRIPE_SECRET_KEY, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY and STRIPE_WEBHOOK_SECRET. See docs/STRIPE.md.')
