import type { Metadata } from 'next'
import { ArrowRight, Check } from 'lucide-react'
import ProductMock from '@/components/marketing/ProductMock'
import TrackedLink from '@/components/marketing/TrackedLink'
import Faq from '@/components/marketing/Faq'
import { buttonClasses } from '@/components/marketing/buttons'
import { FAQS } from '@/lib/marketing/content'
import { buildMetadata } from '@/lib/marketing/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Start free: your Kanban board, with people who’ll nudge you',
  description:
    'Create your free Kanbanflo account in under a minute. A Kanban board, friendly nudges and an AI planner. No credit card required.',
  path: '/start',
  absoluteTitle: true,
})

const POINTS = [
  'Free plan with 50 tasks, shared lists and Jarvis AI',
  'Invite a friend and send your first nudge in minutes',
  'No credit card. Upgrade only if you want to',
]

export default function StartPage() {
  return (
    <>
      <section className="mk-grain">
        <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 pb-24 pt-10 lg:grid-cols-2 lg:pt-16">
          <div>
            <h1 className="font-display text-5xl font-extrabold leading-[1.03] sm:text-6xl">
              Stop carrying your to-do list alone.
            </h1>
            <p className="mt-6 max-w-xl text-xl leading-relaxed text-ink-soft">
              Join Kanbanflo free. Set up a Kanban board, share it with someone who’ll nudge you, and let Jarvis turn your goals into cards.
            </p>
            <ul className="mt-8 space-y-3">
              {POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-lg">
                  <Check aria-hidden className="mt-1 h-6 w-6 shrink-0 rounded-full bg-mint p-1 text-ink" strokeWidth={3} />
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <TrackedLink href="/auth/signup" location="start-primary" event="signup_start" className={buttonClasses('primary', 'text-lg')}>
                Create my free account <ArrowRight aria-hidden className="h-5 w-5" />
              </TrackedLink>
              <TrackedLink href="/auth/login" location="start-login" className="font-semibold text-ink underline underline-offset-4">
                I already have an account
              </TrackedLink>
            </div>
          </div>
          <div className="pb-10">
            <ProductMock />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 pb-24">
        <h2 className="font-display text-3xl font-bold">Quick answers</h2>
        <div className="mt-8">
          <Faq items={FAQS.slice(0, 4)} />
        </div>
        <div className="mt-12 text-center">
          <TrackedLink href="/auth/signup" location="start-bottom" event="signup_start" className={buttonClasses('dark', 'text-lg')}>
            Create my free account
          </TrackedLink>
        </div>
      </section>
    </>
  )
}
