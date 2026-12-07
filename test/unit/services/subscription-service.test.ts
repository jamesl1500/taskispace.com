import { describe, it, expect, vi, beforeEach } from 'vitest'
import type Stripe from 'stripe'
import { createSupabaseMock } from '../../helpers/supabase-mock'
import { SubscriptionService } from '@/lib/services/subscription-service'

const mocks = vi.hoisted(() => ({
  userDb: null as null | { from: (t: string) => unknown },
  adminDb: null as null | { from: (t: string) => unknown },
  sessionCreate: vi.fn(),
  customerCreate: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: 'user1', email: 'a@example.com' } }, error: null }) },
    from: (t: string) => mocks.userDb?.from(t),
  }),
}))

vi.mock('@/lib/supabase/auth', () => ({
  supabaseAdminClient: () => ({ from: (t: string) => mocks.adminDb?.from(t) }),
}))

vi.mock('@/lib/stripe/server', () => ({
  getStripe: () => ({
    customers: { create: (...a: unknown[]) => mocks.customerCreate(...a) },
    checkout: { sessions: { create: (...a: unknown[]) => mocks.sessionCreate(...a) } },
  }),
}))

const proPlan = { id: 'plan-pro', name: 'pro', stripe_price_id_monthly: 'price_m', stripe_price_id_yearly: 'price_y', is_active: true }

function setupCheckout(opts: { plan?: unknown; customerId?: string | null } = {}) {
  mocks.userDb = createSupabaseMock({
    subscription_plans: { data: opts.plan === undefined ? proPlan : opts.plan },
    subscriptions: { data: { user_id: 'user1', stripe_customer_id: opts.customerId === undefined ? 'cus_1' : opts.customerId } },
  })
  mocks.adminDb = createSupabaseMock({ subscriptions: { data: null } })
}

describe('SubscriptionService', () => {
  beforeEach(() => {
    mocks.sessionCreate.mockReset().mockResolvedValue({ url: 'https://checkout.stripe.test/s', client_secret: 'cs_secret' })
    mocks.customerCreate.mockReset().mockResolvedValue({ id: 'cus_new' })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  describe('createCheckoutSession', () => {
    it('finds the plan by name and returns the hosted checkout url', async () => {
      setupCheckout()
      const result = await new SubscriptionService().createCheckoutSession('user1', 'pro', 'monthly')

      expect(result.url).toBe('https://checkout.stripe.test/s')
      const args = mocks.sessionCreate.mock.calls[0][0]
      expect(args.mode).toBe('subscription')
      expect(args.line_items).toEqual([{ price: 'price_m', quantity: 1 }])
      expect(args.metadata).toEqual({ user_id: 'user1', plan_id: 'plan-pro' })
      expect(args.success_url).toContain('{CHECKOUT_SESSION_ID}')
      expect(args).not.toHaveProperty('ui_mode')

      const calls = (mocks.userDb as unknown as ReturnType<typeof createSupabaseMock>).builders.subscription_plans.calls
      expect(calls.some((c) => c.method === 'eq' && c.args[0] === 'name' && c.args[1] === 'pro')).toBe(true)
    })

    it('returns a client secret for embedded checkout', async () => {
      setupCheckout()
      const result = await new SubscriptionService().createCheckoutSession('user1', 'pro', 'yearly', { embedded: true })

      expect(result.clientSecret).toBe('cs_secret')
      expect(result.url).toBeNull()
      const args = mocks.sessionCreate.mock.calls[0][0]
      expect(args.ui_mode).toBe('embedded_page')
      expect(args.line_items[0].price).toBe('price_y')
      expect(args.return_url).toContain('/settings?success=true')
    })

    it('creates a customer and stores it with the service role when none exists', async () => {
      setupCheckout({ customerId: null })
      await new SubscriptionService().createCheckoutSession('user1', 'pro', 'monthly')

      expect(mocks.customerCreate).toHaveBeenCalledWith({ email: 'a@example.com', metadata: { user_id: 'user1' } })
      const admin = mocks.adminDb as unknown as ReturnType<typeof createSupabaseMock>
      expect(admin.builders.subscriptions.calls.some((c) => c.method === 'update')).toBe(true)
    })

    it('reports an unknown plan and a missing price', async () => {
      setupCheckout({ plan: null })
      expect((await new SubscriptionService().createCheckoutSession('user1', 'nope', 'monthly')).error).toBe('Plan not found')

      setupCheckout({ plan: { ...proPlan, stripe_price_id_monthly: null } })
      expect((await new SubscriptionService().createCheckoutSession('user1', 'pro', 'monthly')).error).toBe('Price ID not configured')
    })
  })

  describe('handleWebhookEvent', () => {
    const event = (type: string, object: unknown) => ({ type, id: 'evt_1', data: { object } }) as unknown as Stripe.Event

    it('marks the subscription past_due on invoice.payment_failed (current invoice shape)', async () => {
      mocks.adminDb = createSupabaseMock({ subscriptions: { data: null } })
      await new SubscriptionService().handleWebhookEvent(
        event('invoice.payment_failed', { parent: { subscription_details: { subscription: 'sub_1' } } })
      )
      const calls = (mocks.adminDb as unknown as ReturnType<typeof createSupabaseMock>).builders.subscriptions.calls
      expect(calls).toContainEqual({ method: 'update', args: [{ status: 'past_due' }] })
      expect(calls).toContainEqual({ method: 'eq', args: ['stripe_subscription_id', 'sub_1'] })
    })

    it('stores the period from the subscription item on subscription.updated', async () => {
      mocks.adminDb = createSupabaseMock({ subscriptions: { data: { id: 'row1' } } })
      await new SubscriptionService().handleWebhookEvent(
        event('customer.subscription.updated', {
          id: 'sub_1',
          customer: 'cus_1',
          status: 'active',
          cancel_at_period_end: true,
          canceled_at: null,
          items: { data: [{ current_period_start: 1_700_000_000, current_period_end: 1_702_592_000 }] },
        })
      )
      const update = (mocks.adminDb as unknown as ReturnType<typeof createSupabaseMock>).builders.subscriptions.calls.find((c) => c.method === 'update')
      expect(update?.args[0]).toMatchObject({
        status: 'active',
        cancel_at_period_end: true,
        current_period_end: new Date(1_702_592_000 * 1000).toISOString(),
      })
    })
  })
})
