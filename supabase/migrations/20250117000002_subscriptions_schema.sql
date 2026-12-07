-- Billing schema: plans, subscriptions and usage counters.
-- Idempotent: safe to run on a database where these tables already exist.
-- Writes to subscriptions happen server-side (Stripe webhook / sync route, service role).
-- Users can only READ their own subscription, so they cannot grant themselves Pro.

CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  price_monthly numeric(10, 2) NOT NULL DEFAULT 0,
  price_yearly numeric(10, 2),
  stripe_price_id_monthly text,
  stripe_price_id_yearly text,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  limits jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS subscription_plans_name_key ON public.subscription_plans (name);

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES public.subscription_plans (id),
  stripe_customer_id text,
  stripe_subscription_id text,
  status text NOT NULL DEFAULT 'active',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  canceled_at timestamptz,
  trial_end timestamptz,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS subscriptions_user_id_key ON public.subscriptions (user_id);
CREATE INDEX IF NOT EXISTS subscriptions_stripe_customer_idx ON public.subscriptions (stripe_customer_id);
CREATE INDEX IF NOT EXISTS subscriptions_stripe_subscription_idx ON public.subscriptions (stripe_subscription_id);

CREATE TABLE IF NOT EXISTS public.subscription_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  metric_name text NOT NULL,
  current_value integer NOT NULL DEFAULT 0,
  period_start timestamptz NOT NULL DEFAULT now(),
  period_end timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS subscription_usage_user_metric_key ON public.subscription_usage (user_id, metric_name);

ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_usage ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Plans are readable" ON public.subscription_plans;
CREATE POLICY "Plans are readable" ON public.subscription_plans
  FOR SELECT USING (is_active);

DROP POLICY IF EXISTS "Users read own subscription" ON public.subscriptions;
CREATE POLICY "Users read own subscription" ON public.subscriptions
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users read own usage" ON public.subscription_usage;
CREATE POLICY "Users read own usage" ON public.subscription_usage
  FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users insert own usage" ON public.subscription_usage;
CREATE POLICY "Users insert own usage" ON public.subscription_usage
  FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users update own usage" ON public.subscription_usage;
CREATE POLICY "Users update own usage" ON public.subscription_usage
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Seed the two plans (limits mirror types/subscriptions.ts). Stripe price ids are
-- supplied through STRIPE_PRICE_ID_PRO_MONTHLY / STRIPE_PRICE_ID_PRO_YEARLY, which
-- take precedence over these columns.
INSERT INTO public.subscription_plans (name, description, price_monthly, price_yearly, limits)
SELECT 'free', 'Everything you need to get started', 0, 0,
  '{"maxTasks":50,"maxWorkspaces":1,"maxFriends":10,"maxNudgesPerDay":3,"jarvisConversationsPerMonth":5,"jarvisTokensPerMonth":10000,"conversationHistoryDays":30,"maxFileSize":1048576}'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM public.subscription_plans WHERE name = 'free');

INSERT INTO public.subscription_plans (name, description, price_monthly, price_yearly, limits)
SELECT 'pro', 'Unlimited boards, tasks and Jarvis', 5, 60,
  '{"maxTasks":-1,"maxWorkspaces":-1,"maxFriends":-1,"maxNudgesPerDay":-1,"jarvisConversationsPerMonth":-1,"jarvisTokensPerMonth":100000,"conversationHistoryDays":-1,"maxFileSize":10485760}'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM public.subscription_plans WHERE name = 'pro');

-- Backfill: give any existing user without a subscription the free plan.
INSERT INTO public.subscriptions (user_id, plan_id, status)
SELECT u.id, p.id, 'active'
FROM auth.users u
CROSS JOIN (SELECT id FROM public.subscription_plans WHERE name = 'free' LIMIT 1) p
WHERE NOT EXISTS (SELECT 1 FROM public.subscriptions s WHERE s.user_id = u.id);
