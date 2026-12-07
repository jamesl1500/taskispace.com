# GitHub Actions Deployment Guide

This repository uses GitHub Actions for automated CI/CD. Below is a comprehensive guide to set up and use the deployment workflows.

## 📋 Required GitHub Secrets

Before using the workflows, configure these secrets in your repository settings (`Settings > Secrets and variables > Actions`):

### Supabase Secrets
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` - Supabase anon/publishable key
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key (admin access)
- `SUPABASE_PROJECT_REF` - Supabase project reference ID
- `SUPABASE_ACCESS_TOKEN` - Supabase CLI access token
- `SUPABASE_DB_PASSWORD` - Database password for migrations

### Vercel Secrets
- `VERCEL_TOKEN` - Vercel authentication token
- `VERCEL_ORG_ID` - Your Vercel organization ID
- `VERCEL_PROJECT_ID` - Your Vercel project ID
- `DEPLOY_WITH_ACTIONS` (repository **variable**, not secret) - set to `true` to enable the Vercel preview/production jobs once the three secrets above exist. Leave unset if Vercel deploys via its Git integration.

### Application Secrets
- `NEXT_PUBLIC_APP_URL` - Your production app URL (e.g., https://www.kanbanflo.com)
- `ANTHROPIC_API_KEY` - Anthropic API key for Jarvis AI (Claude Sonnet 5.5)
- `STRIPE_SECRET_KEY` - Stripe secret key
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook secret
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` - Stripe publishable key (`pk_...`); enables the on-site checkout. It is inlined at build time, so set it before building
- `STRIPE_PRICE_ID_PRO_MONTHLY`, `STRIPE_PRICE_ID_PRO_YEARLY` - Stripe price ids for Pro (see docs/STRIPE.md)
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service-role key (server only; never prefix with NEXT_PUBLIC_)
- `RESEND_API_KEY` - Resend API key for transactional email (see docs/EMAIL.md)
- `EMAIL_FROM` - Sender on your verified Resend domain, e.g. `Kanbanflo <notifications@kanbanflo.com>`

### Optional Secrets
- `SNYK_TOKEN` - Snyk security scanning token (optional)
- `CODECOV_TOKEN` - Codecov token for coverage reports (optional)

## Workflows

| Workflow | Trigger | What it does |
|---|---|---|
| `deploy.yml` | PR to / push on `master`, manual | Calls `ci.yml`; PRs get a Vercel preview; `master` deploys to production, then smoke-tests `/`, `/features`, `/pricing`, `/start`, `/robots.txt`, `/sitemap.xml`, `/api/health` and the Foundry Frame footer link |
| `ci.yml` | called by deploy, manual | integrity guard → lint / typecheck / tests+coverage → production build; plus `npm audit`. Final job **CI passed** is the single gate |
| `security.yml` | push/PR to master, weekly | CodeQL, dependency review (PRs), integrity guard, `npm audit` |
| `migrate.yml` | manual (type `migrate`) | Applies Supabase migrations to production |
| `lighthouse.yml` | weekly, manual | Lighthouse against the live site |
| Dependabot | weekly | npm + GitHub Actions update PRs (minor/patch grouped) |

Package manager is **npm** (`package-lock.json`). The old pnpm lockfile was removed.

### Branch protection

`master` requires a pull request, blocks force-pushes and deletion, and requires conversations to be resolved. After the first PR has run, also require the status check **CI / CI passed** (Settings → Branches, or `gh api` as in the setup notes) so merges are blocked on a red pipeline.

### Required secrets

Same as above, plus optionally `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`, `NEXT_PUBLIC_CONTACT_EMAIL` as repository **variables/secrets** in your hosting environment. `SUPABASE_SERVICE_ROLE_KEY` must **not** have a `NEXT_PUBLIC_` prefix.
