# Kanbanflo

A Kanban board built for accountability: drag cards across lists, share boards, get friendly nudges, post your wins, and let **Jarvis**, an AI planner, turn goals into cards.

Created by [Foundry Frame](https://www.foundryframe.com).

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript 6 · Tailwind CSS 4 · Supabase (auth, Postgres, realtime, storage) · Stripe · Anthropic Claude · TanStack Query · Vitest + Testing Library

## Getting started

```bash
nvm use            # Node 22 (>= 20.9)
npm ci
cp .env.example .env   # fill in Supabase, Stripe, Anthropic values
npm run dev
```

Never prefix secrets with `NEXT_PUBLIC_`: those are shipped to the browser. See [docs/SECURITY.md](docs/SECURITY.md).

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run verify` | Integrity guard + lint + typecheck + tests (what CI runs) |
| `npm test` / `test:watch` / `test:coverage` | Vitest |
| `npm run check:integrity` | Fails on hidden-payload patterns in tracked files |

## Project layout

```
app/(marketing)/   public marketing site (home, features, pricing, about, for/[slug], legal)
app/(funnel)/      distraction-free conversion pages (/start)
app/               authenticated app (timeline, workspaces, tasks, lists, jarvis, ...) + api/
components/brand/  logo + brand marks
components/marketing/  marketing UI (header, footer, pricing, FAQ, JSON-LD)
lib/marketing/     site config, content, SEO helpers, routes, attribution
proxy.ts           session refresh + route protection (skips marketing pages)
test/              unit tests (+ helpers/supabase-mock.ts)
docs/              SEO audit, security notes
```

Marketing copy lives in `lib/marketing/content.ts`; add a persona there and a `/for/<slug>` page, sitemap entry and metadata are generated automatically.

## CI/CD

GitHub Actions: `deploy.yml` runs `ci.yml` (integrity → lint/typecheck/test → build, plus audit) on every PR and push to `master`; PRs get a Vercel preview, `master` deploys to production and is smoke-tested. `migrate.yml` (manual) applies Supabase migrations. `security.yml` runs CodeQL, dependency review and audits. Dependabot proposes weekly updates. See [.github/DEPLOYMENT.md](.github/DEPLOYMENT.md).

`master` is protected: changes land through pull requests.
