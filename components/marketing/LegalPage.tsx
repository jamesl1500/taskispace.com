import type { ReactNode } from 'react'

interface LegalPageProps {
  title: string
  updated: string
  children: ReactNode
}

export default function LegalPage({ title, updated, children }: LegalPageProps) {
  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-display text-5xl font-extrabold">{title}</h1>
      <p className="mt-3 text-sm text-ink-soft">Last updated {updated}</p>
      <div className="mt-10 space-y-5 text-lg leading-relaxed text-ink-soft [&_a]:font-semibold [&_a]:text-orbit [&_a]:underline [&_h2]:mt-12 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-ink">
        {children}
      </div>
    </article>
  )
}
