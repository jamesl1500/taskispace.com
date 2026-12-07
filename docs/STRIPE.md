# Stripe setup

Kanbanflo Pro is **$5/month or $60/year**. Checkout, the billing portal and webhooks are built; this is the one-time setup.

## Keys

| Variable | Where | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | browser + build | `pk_test_...` / `pk_live_...`. Inlined at **build time**: redeploy after changing it. Powers the on-site (embedded) checkout at `/checkout`. |
| `STRIPE_SECRET_KEY` | server only | `sk_test_...` / `sk_live_...`. Never expose it. |
| `STRIPE_WEBHOOK_SECRET` | server only | `whsec_...` from the webhook endpoint (below). |
| `STRIPE_PRICE_ID_PRO_MONTHLY` / `_YEARLY` | server only | Take precedence over the price ids stored in `subscription_plans`. |

Use **test-mode** keys everywhere until the flow works, then switch the production environment to live keys (publishable, secret, webhook secret and price ids must all be from the same mode).

Without a publishable key the pricing button falls back to Stripe's hosted Checkout page, so payments still work; the key is what keeps customers on kanbanflo.com.

## 1. Create the product and prices

```bash
node --env-file=.env scripts/stripe-setup.mjs
```

It creates "Kanbanflo Pro" with the two prices (or finds them again, so it is safe to re-run) and prints the `STRIPE_PRICE_ID_*` values to copy into your environment.

## 2. Apply the database migration

`supabase/migrations/20261206000000_subscriptions_schema.sql` creates `subscription_plans`, `subscriptions` and `subscription_usage`, seeds the `free` and `pro` plans and gives existing users the free plan. It is idempotent. Users can read their subscription but only the server (service role) can change it.

## 3. Webhook endpoint

In the Stripe Dashboard: Developers, Webhooks, add endpoint

- URL: `https://www.kanbanflo.com/api/stripe/webhook`
- Events: `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_succeeded`, `invoice.payment_failed`

Copy the signing secret into `STRIPE_WEBHOOK_SECRET`. Locally: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

## 4. Customer portal

Dashboard, Settings, Billing, Customer portal: enable it and allow cancelling subscriptions and updating payment methods. "Manage subscription" in Settings opens it.

## 5. Test the flow

1. Sign up, go to `/pricing`, choose Pro.
2. Pay with `4242 4242 4242 4242`, any future expiry, any CVC.
3. You land on Settings, Subscription; the plan flips to Pro (immediately via sync, and via the webhook).
4. Failure paths: `4000 0000 0000 0341` (attach succeeds, charge fails) and `4000 0000 0000 9995` (insufficient funds) should mark the subscription `past_due`.

## How it fits together

- `POST /api/stripe/checkout` creates the Checkout Session (`embedded: true` returns a `clientSecret` for `/checkout`; otherwise a hosted `url`). `planId` may be a plan name (`pro`) or a plan uuid.
- `POST /api/stripe/webhook` verifies the signature and updates `subscriptions`.
- `POST /api/stripe/sync-subscription` re-reads the subscription from Stripe (used right after checkout and as a fallback if a webhook is delayed).
- `GET /api/stripe/portal` returns a billing portal URL.
- Helpers live in `lib/stripe/`: `server.ts` (lazy client), `client.ts` (Stripe.js), `helpers.ts` (period/invoice parsing, price resolution).

## Known limits

- Usage counters (`incrementUsage`) overwrite rather than add to the stored value; review before relying on per-user limits.
- No trial period, tax collection or proration settings are configured. Add them to the Checkout Session in `createCheckoutSession` if needed.
