import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import FeatureIcon from '@/components/marketing/FeatureIcon'
import JsonLd from '@/components/marketing/JsonLd'
import TrackedLink from '@/components/marketing/TrackedLink'
import { buttonClasses } from '@/components/marketing/buttons'
import { FEATURES } from '@/lib/marketing/content'
import { breadcrumbJsonLd, buildMetadata } from '@/lib/marketing/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Features: nudges, AI planning, shared lists and more',
  description:
    'Friendly nudges, Jarvis AI planning, workspaces with lists and subtasks, a timeline of wins, real-time conversations and smart notifications.',
  path: '/features',
})

export default function FeaturesPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Features', path: '/features' }])} />
      <section className="mk-grain border-b border-ink/10">
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-orbit">Features</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-extrabold leading-tight sm:text-6xl">
            Everything you need to finish things, together.
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-ink-soft">
            TaskiSpace pairs a clean, capable task manager with the one thing solo apps can’t offer: people who’ll notice.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-24 px-5 py-24">
        {FEATURES.map((feature, i) => (
          <section
            key={feature.id}
            id={feature.id}
            className={`grid items-center gap-10 md:grid-cols-2 ${i % 2 ? 'md:[&>*:first-child]:order-2' : ''}`}
          >
            <div>
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-paper">
                <FeatureIcon icon={feature.icon} className="h-7 w-7" />
              </span>
              <h2 className="mt-6 font-display text-4xl font-bold">{feature.title}</h2>
              <p className="mt-3 text-xl font-medium">{feature.blurb}</p>
              <p className="mt-4 text-lg leading-relaxed text-ink-soft">{feature.detail}</p>
            </div>
            <div
              aria-hidden
              className={`flex aspect-[4/3] items-center justify-center rounded-[2rem] border-2 border-ink shadow-[8px_8px_0_0_#101828] ${
                ['bg-mint/50', 'bg-orbit/15', 'bg-signal/20'][i % 3]
              }`}
            >
              <FeatureIcon icon={feature.icon} className="h-24 w-24 text-ink" />
            </div>
          </section>
        ))}
      </div>

      <section className="px-5 pb-24">
        <div className="mx-auto max-w-4xl rounded-[2rem] border-2 border-ink bg-ink p-12 text-center text-paper">
          <h2 className="font-display text-4xl font-bold">Ready to get started?</h2>
          <p className="mt-3 text-paper/75">Free forever for individuals. Upgrade when you’re ready.</p>
          <TrackedLink href="/start" location="features-bottom" className={buttonClasses('primary', 'mt-8')}>
            Start free <ArrowRight aria-hidden className="h-5 w-5" />
          </TrackedLink>
        </div>
      </section>
    </>
  )
}
