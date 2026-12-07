import type { Metadata } from 'next'
import { ArrowRight, Sparkles } from 'lucide-react'
import ProductMock from '@/components/marketing/ProductMock'
import TrackedLink from '@/components/marketing/TrackedLink'
import FeatureIcon from '@/components/marketing/FeatureIcon'
import Faq from '@/components/marketing/Faq'
import JsonLd from '@/components/marketing/JsonLd'
import { buttonClasses } from '@/components/marketing/buttons'
import { FAQS, FEATURES, PERSONAS, PRICING } from '@/lib/marketing/content'
import { faqJsonLd, softwareApplicationJsonLd, buildMetadata } from '@/lib/marketing/seo'
import { SITE } from '@/lib/marketing/site'

export const metadata: Metadata = buildMetadata({
  title: `${SITE.name}: the Kanban board that nudges you to done`,
  description: SITE.description,
  path: '/',
  absoluteTitle: true,
})

const STEPS = [
  {
    n: '01',
    title: 'Capture it',
    body: 'Add cards to your board yourself, or tell Jarvis what’s on your mind and let it draft them.',
  },
  {
    n: '02',
    title: 'Share the board',
    body: 'Invite a friend, study group or team. Pick who gets to edit, review or just watch.',
  },
  {
    n: '03',
    title: 'Drag it to done',
    body: 'Move cards across as work progresses. Friendly nudges land when it counts; finish, post the win and keep going.',
  },
] as const

export default function HomePage() {
  return (
    <>
      <JsonLd data={[softwareApplicationJsonLd(), faqJsonLd(FAQS)]} />

      {/* Hero */}
      <section className="mk-grain relative overflow-hidden border-b border-ink/10">
        <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 pb-24 pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:pt-24">
          <div className="mk-rise">
            <p className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-1.5 text-sm font-semibold text-ink">
              <Sparkles aria-hidden className="h-4 w-4 text-signal" />
              Free to start · No credit card
            </p>
            <h1 className="mt-6 font-display text-5xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-6xl lg:text-7xl">
              The Kanban board that{' '}
              <span className="relative whitespace-nowrap text-signal">
                nudges you
                <svg aria-hidden viewBox="0 0 300 12" className="absolute -bottom-2 left-0 w-full" preserveAspectRatio="none">
                  <path d="M2 8 C 60 1, 120 12, 190 5 S 280 4, 298 7" fill="none" stroke="#101828" strokeWidth="3.5" strokeLinecap="round" />
                </svg>
              </span>
              {' '}to done.
            </h1>
            <p className="mt-8 max-w-xl text-xl leading-relaxed text-ink-soft">
              Kanbanflo is a Kanban board built for accountability. Drag cards across lists, share the board, get friendly nudges,
              and let <strong className="font-semibold text-ink">Jarvis</strong>, your AI planner, turn “I should…” into cards.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <TrackedLink href="/start" location="hero-primary" className={buttonClasses('primary', 'text-lg')}>
                Start free <ArrowRight aria-hidden className="h-5 w-5" />
              </TrackedLink>
              <TrackedLink href="/features" location="hero-secondary" className={buttonClasses('secondary', 'text-lg')}>
                See how it works
              </TrackedLink>
            </div>
            <p className="mt-5 text-sm text-ink-soft">Free plan includes 50 tasks, shared boards and Jarvis. Upgrade only if you outgrow it.</p>
          </div>

          <div className="mk-rise pb-10 pt-6 lg:pt-0" style={{ animationDelay: '0.15s' }}>
            <ProductMock />
          </div>
        </div>
      </section>

      {/* Differentiator */}
      <section className="bg-ink text-paper">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-mint">Why Kanbanflo is different</p>
          <h2 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight sm:text-5xl">
            A board shows what’s moving. A friend makes sure it moves.
          </h2>
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-paper/15 md:grid-cols-3">
            {[
              ['A real Kanban board', 'Every workspace is a board: lists as columns, cards you drag as work moves, with subtasks, tags and due dates on each card.'],
              ['Accountability built in', 'Nudges, shared boards and a timeline of wins are core, not an add-on bolted onto a solo app.'],
              ['AI that does the busywork', 'Jarvis breaks goals into steps and creates the cards for you, only when you say so.'],
            ].map(([title, body]) => (
              <div key={title} className="bg-ink p-8">
                <h3 className="font-display text-2xl font-bold">{title}</h3>
                <p className="mt-3 leading-relaxed text-paper/75">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-5 py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-orbit">Everything in one orbit</p>
          <h2 className="mt-4 font-display text-4xl font-bold leading-tight text-ink sm:text-5xl">
            A board at the center. The motivation you don’t get from an app alone.
          </h2>
        </div>
        <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, i) => (
            <li
              key={feature.id}
              className={`rounded-3xl border-2 border-ink p-7 shadow-[6px_6px_0_0_#101828] transition-transform hover:-translate-y-1 ${
                ['bg-white', 'bg-mint/40', 'bg-white', 'bg-signal/15', 'bg-white', 'bg-orbit/10'][i % 6]
              }`}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-paper">
                <FeatureIcon icon={feature.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-2xl font-bold text-ink">{feature.title}</h3>
              <p className="mt-2 font-medium text-ink">{feature.blurb}</p>
              <p className="mt-3 leading-relaxed text-ink-soft">{feature.detail}</p>
            </li>
          ))}
        </ul>
        <div className="mt-12">
          <TrackedLink href="/features" location="home-features" className={buttonClasses('dark')}>
            Explore all features <ArrowRight aria-hidden className="h-5 w-5" />
          </TrackedLink>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-ink/10 bg-paper-deep">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <h2 className="max-w-2xl font-display text-4xl font-bold leading-tight text-ink sm:text-5xl">Three steps from “someday” to done.</h2>
          <ol className="mt-14 grid gap-10 md:grid-cols-3">
            {STEPS.map((step) => (
              <li key={step.n}>
                <span className="font-display text-6xl font-extrabold text-signal">{step.n}</span>
                <h3 className="mt-2 font-display text-2xl font-bold text-ink">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-ink-soft">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Use cases */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <h2 className="max-w-2xl font-display text-4xl font-bold leading-tight text-ink sm:text-5xl">Built for people who do better together.</h2>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2">
          {PERSONAS.map((p) => (
            <li key={p.slug}>
              <TrackedLink
                href={`/for/${p.slug}`}
                location={`home-persona-${p.slug}`}
                className="group flex h-full flex-col rounded-3xl border-2 border-ink bg-white p-7 transition-all hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#101828]"
              >
                <span className="text-sm font-semibold uppercase tracking-wider text-orbit">{p.audience}</span>
                <span className="mt-2 font-display text-2xl font-bold text-ink">{p.headline}</span>
                <span className="mt-3 flex-1 text-ink-soft">{p.subhead}</span>
                <span className="mt-5 inline-flex items-center gap-2 font-semibold text-ink">
                  Learn more <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </TrackedLink>
            </li>
          ))}
        </ul>
      </section>

      {/* Pricing teaser */}
      <section className="bg-orbit text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-5 py-20 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">Free to start. ${PRICING.pro.monthly}/month when you’re ready for more.</h2>
            <p className="mt-4 text-lg text-white/85">Unlimited tasks, workspaces and Jarvis conversations on Pro. Cancel any time.</p>
          </div>
          <TrackedLink href="/pricing" location="home-pricing" className={buttonClasses('primary', 'shrink-0 text-lg')}>
            Compare plans <ArrowRight aria-hidden className="h-5 w-5" />
          </TrackedLink>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-5 py-24">
        <h2 className="font-display text-4xl font-bold text-ink sm:text-5xl">Questions, answered.</h2>
        <div className="mt-10">
          <Faq items={FAQS} />
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 pb-24">
        <div className="mx-auto max-w-6xl rounded-[2.5rem] border-2 border-ink bg-signal p-10 text-center shadow-[10px_10px_0_0_#101828] sm:p-16">
          <h2 className="mx-auto max-w-3xl font-display text-4xl font-extrabold leading-tight text-ink sm:text-6xl">Your future self is counting on you. So are we.</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg font-medium text-ink/80">Create a free account in under a minute and invite your first accountability partner.</p>
          <TrackedLink href="/start" location="home-final" className={buttonClasses('dark', 'mt-9 text-lg')}>
            Start free <ArrowRight aria-hidden className="h-5 w-5" />
          </TrackedLink>
        </div>
      </section>
    </>
  )
}
