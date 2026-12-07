import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowRight, Check } from 'lucide-react'
import JsonLd from '@/components/marketing/JsonLd'
import TrackedLink from '@/components/marketing/TrackedLink'
import { buttonClasses } from '@/components/marketing/buttons'
import { getPersona, PERSONAS } from '@/lib/marketing/content'
import { breadcrumbJsonLd, buildMetadata } from '@/lib/marketing/seo'

interface Props {
  params: Promise<{ slug: string }>
}

export const dynamicParams = false

export function generateStaticParams() {
  return PERSONAS.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const persona = getPersona((await params).slug)
  if (!persona) return {}
  return buildMetadata({
    title: persona.seoTitle,
    description: persona.seoDescription,
    path: `/for/${persona.slug}`,
  })
}

export default async function PersonaPage({ params }: Props) {
  const persona = getPersona((await params).slug)
  if (!persona) notFound()

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: persona.audience, path: `/for/${persona.slug}` },
        ])}
      />
      <section className="mk-grain border-b border-ink/10">
        <div className="mx-auto max-w-6xl px-5 pb-24 pt-16">
          <p className="inline-block rounded-full border-2 border-ink bg-white px-4 py-1.5 text-sm font-semibold">For {persona.audience.toLowerCase()}</p>
          <h1 className="mt-6 max-w-3xl font-display text-5xl font-extrabold leading-[1.05] sm:text-6xl">{persona.headline}</h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-ink-soft">{persona.subhead}</p>
          <TrackedLink href={`/start?utm_source=persona&utm_campaign=${persona.slug}`} location={`persona-${persona.slug}-hero`} className={buttonClasses('primary', 'mt-10 text-lg')}>
            Start free <ArrowRight aria-hidden className="h-5 w-5" />
          </TrackedLink>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="font-display text-3xl font-bold">The problem</h2>
        <p className="mt-4 max-w-3xl text-xl leading-relaxed text-ink-soft">{persona.problem}</p>
      </section>

      <section className="border-y border-ink/10 bg-paper-deep">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="font-display text-3xl font-bold">How TaskiSpace helps</h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {persona.benefits.map((b) => (
              <li key={b.title} className="rounded-3xl border-2 border-ink bg-white p-7">
                <Check aria-hidden className="h-7 w-7 rounded-full bg-mint p-1 text-ink" strokeWidth={3} />
                <h3 className="mt-4 font-display text-xl font-bold">{b.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{b.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-5 py-24 text-center">
        <h2 className="font-display text-4xl font-bold">Try it with your first list.</h2>
        <TrackedLink href={`/start?utm_source=persona&utm_campaign=${persona.slug}`} location={`persona-${persona.slug}-bottom`} className={buttonClasses('dark', 'mt-8')}>
          Create a free account
        </TrackedLink>
      </section>
    </>
  )
}
