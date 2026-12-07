# Kanbanflo SEO Audit

**Date:** 2026-12-06 · **Scope:** public marketing site (`/`, `/features`, `/pricing`, `/start`, `/about`, `/for/*`, `/privacy`, `/terms`) and indexation controls for the private app.
**Method:** code review, production build (`next build`), `next start` smoke tests with `curl` (status codes, rendered `<head>`, headers), and Playwright screenshots at 1440px and 390px. A Lighthouse run against the live domain has **not** been done yet. The `lighthouse.yml` workflow does it weekly once deployed.

## Summary

| Area | Before | After |
|---|---|---|
| Homepage | Developer launchpad listing every route; no real value proposition, duplicate JSX prop that failed typecheck | Full marketing home with single H1, benefit-led copy, FAQ, internal links |
| Titles / descriptions | One global default | Unique, length-checked title + description per page (unit-tested) |
| Canonical URLs | None | Self-referencing canonical on every public page |
| Open Graph / Twitter | None | Generated 1200×630 OG image, absolute URLs, per-page titles |
| Structured data | None | Organization, WebSite, SoftwareApplication (+ Offers), FAQPage, BreadcrumbList |
| `sitemap.xml` / `robots.txt` | Missing | Generated; private routes disallowed |
| Private app indexation | Indexable (would have been crawled) | `X-Robots-Tag: noindex` on all app/auth routes + robots disallow |
| Pricing page | Client-only, no metadata, false "6 Free Months!" claim, broken `/signup` link | Server-rendered metadata + FAQ schema; claim removed; link fixed |
| Favicon / app icons | Default Next.js favicon | Brand SVG icon, generated Apple touch icon, web manifest |
| Security headers | None | HSTS, nosniff, frame, referrer, permissions policy; `X-Powered-By` removed |
| 404 / error pages | Default | Branded, `noindex` |
| Footer attribution | None | "Created by Foundry Frame" → https://www.foundryframe.com (unit-tested + smoke-tested in CI) |

## Findings

### Fixed in this change

1. **No real homepage.** Rebuilt around one message: *the Kanban board that nudges you to done*. Primary keyword themes: "kanban board", "free kanban board", "online kanban board", "accountability app", "AI task planner".
2. **Missing metadata infrastructure.** `metadataBase`, title template, descriptions, canonical, OG/Twitter, theme color, viewport.
3. **No crawl controls.** Added `sitemap.ts`, `robots.ts`; noindex headers for `/auth`, `/onboarding`, `/settings`, `/timeline`, `/workspaces`, `/tasks`, `/lists`, `/conversations`, `/jarvis`, `/notifications`, `/friends`, `/search`, `/profiles`, `/accept-invitation`, `/api`.
4. **Localhost leaking into canonicals.** `NEXT_PUBLIC_APP_URL` pointing at localhost is ignored outside `development`; falls back to `https://www.kanbanflo.com`.
5. **Structured data.** `serializeJsonLd` escapes `<` so content can never break out of the script tag.
6. **Long-tail landing pages.** `/for/students`, `/for/freelancers`, `/for/teams`, `/for/accountability-partners`, statically generated from `lib/marketing/content.ts` (add a persona there and it appears in the sitemap automatically).
7. **Conversion funnel.** `/start` is a distraction-free landing page (logo only, one CTA). First-touch UTM capture and event hooks (`cta_click`, `signup_start`, `checkout_start`, `marketing_view`) feed Plausible and/or a GTM `dataLayer`.
8. **Accessibility affecting SEO/UX.** Skip link, labelled nav landmarks, `aria-current`, accessible FAQ (`<details>`), reduced-motion support, status roles on loading skeletons, labelled icon-only buttons.
9. **Performance.** Marketing pages are fully static (○/●), the middleware skips them (no auth round-trip), fonts are self-hosted via `next/font`, no client JS beyond the header/pricing toggle.
10. **Stale/duplicate routes.** Removed unauthenticated debug endpoints and empty files that produced invalid route modules.

### Open: needs you (cannot be done from the repo)

| # | Item | Why it matters |
|---|---|---|
| 1 | Set `NEXT_PUBLIC_APP_URL=https://www.kanbanflo.com` in the production environment | Canonicals, sitemap and OG URLs derive from it |
| 2 | Verify the domain in **Google Search Console** and **Bing Webmaster Tools**; submit `/sitemap.xml` | Fastest path to indexation + query data |
| 3 | Set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` (or add GTM) | Analytics is off until configured |
| 4 | Set `NEXT_PUBLIC_CONTACT_EMAIL` | Legal pages currently route contact requests through Foundry Frame |
| 5 | Have counsel review `/privacy` and `/terms` | They are accurate drafts of current data flows, not legal advice |
| 6 | Replace `app/favicon.ico` with a brand `.ico` | Legacy browsers/crawlers still request it; the SVG icon covers modern ones |
| 7 | Run Lighthouse on the deployed URL; target ≥ 95 on all four categories | Not measured yet |

### Recommended next (content & authority)

- **Case study + backlinks:** publish the Foundry Frame case study and link it to `https://www.kanbanflo.com` (and back). One authoritative backlink beats a dozen directories.
- **Proof, once real:** add real testimonials / usage counts to the home page and `Review`/`AggregateRating` schema **only** when they exist. Nothing fabricated is shipped today.
- **Comparison pages:** "Kanbanflo vs Todoist / Trello / Notion for accountability" is the highest-intent long-tail.
- **Blog / guides:** accountability-partner guides, "how to use nudges", study-plan templates, each linking to the matching `/for/*` page.
- **Product Hunt / Hacker News launch:** use `/start?utm_source=producthunt` so attribution is captured.

## Per-page reference

| Path | Title | Indexable |
|---|---|---|
| `/` | Kanbanflo: the Kanban board that nudges you to done | ✅ |
| `/features` | Features: nudges, AI planning, shared lists and more \| Kanbanflo | ✅ |
| `/pricing` | Pricing: free to start, $5/month for Pro \| Kanbanflo | ✅ |
| `/start` | Start free: your Kanban board, with people who’ll nudge you | ✅ |
| `/about` | About Kanbanflo \| Kanbanflo | ✅ |
| `/for/{slug}` | Task manager for students / freelancers / … \| Kanbanflo | ✅ |
| `/privacy`, `/terms` | Privacy Policy / Terms of Service \| Kanbanflo | ✅ (low priority) |
| App + auth routes | n/a | ❌ noindex |

## Verification

`test/unit/marketing/lib.test.ts` enforces: unique ids/slugs, title ≤ 60 and description 70–160 chars for use-case pages, sitemap has no private routes and no duplicates, robots disallows private paths, JSON-LD is script-safe, no localhost canonicals, and the yearly price is not misrepresented. The deploy workflow smoke-tests production for the footer credit, `robots.txt`, `sitemap.xml` and `/api/health`.
