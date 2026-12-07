import type { Metadata } from 'next'
import JsonLd from '@/components/marketing/JsonLd'
import TrackedLink from '@/components/marketing/TrackedLink'
import { buttonClasses } from '@/components/marketing/buttons'
import { breadcrumbJsonLd, buildMetadata } from '@/lib/marketing/seo'
import { SITE } from '@/lib/marketing/site'

export const metadata: Metadata = buildMetadata({
  title: 'About TaskiSpace',
  description:
    'TaskiSpace exists because people finish more when someone’s watching, kindly. Designed and built by Foundry Frame.',
  path: '/about',
})

const PRINCIPLES = [
  ['Accountability beats willpower', 'Motivation fades. A friendly person who notices doesn’t.'],
  ['Kind by default', 'Nudges are specific, optional and human. Nobody gets shamed by an algorithm.'],
  ['Light on process', 'Enough structure to stay organized, never so much that managing the tool becomes the work.'],
  ['Your data is yours', 'Private by default, shared only when you choose, exportable on Pro.'],
] as const

export default function AboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }])} />
      <section className="mk-grain border-b border-ink/10">
        <div className="mx-auto max-w-4xl px-5 pb-20 pt-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-orbit">About</p>
          <h1 className="mt-4 font-display text-5xl font-extrabold leading-tight sm:text-6xl">
            We built the task manager we needed: one with a witness.
          </h1>
          <p className="mt-8 text-xl leading-relaxed text-ink-soft">
            Most task apps are great at storing intentions and terrible at helping you act on them. The missing ingredient
            isn’t another view or filter. It’s other people. TaskiSpace puts accountability, kindly, at the center.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-20">
        <h2 className="font-display text-4xl font-bold">What we believe</h2>
        <dl className="mt-10 grid gap-6 sm:grid-cols-2">
          {PRINCIPLES.map(([title, body]) => (
            <div key={title} className="rounded-3xl border-2 border-ink bg-white p-7">
              <dt className="font-display text-xl font-bold">{title}</dt>
              <dd className="mt-2 leading-relaxed text-ink-soft">{body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="border-y border-ink/10 bg-paper-deep">
        <div className="mx-auto max-w-4xl px-5 py-20">
          <h2 className="font-display text-4xl font-bold">Designed and built by Foundry Frame</h2>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">
            TaskiSpace is a product of{' '}
            <a href={SITE.creator.url} target="_blank" rel="noopener" className="font-semibold text-orbit underline underline-offset-4">
              Foundry Frame
            </a>
            , a studio that takes products from idea to production: brand, design, engineering and growth, under one roof.
          </p>
          <a href={SITE.creator.url} target="_blank" rel="noopener" className={buttonClasses('dark', 'mt-8')}>
            Visit Foundry Frame
          </a>
        </div>
      </section>

      <section className="px-5 py-24 text-center">
        <h2 className="font-display text-4xl font-bold">Come get things done with us.</h2>
        <TrackedLink href="/start" location="about-bottom" className={buttonClasses('primary', 'mt-8 text-lg')}>
          Start free
        </TrackedLink>
      </section>
    </>
  )
}
