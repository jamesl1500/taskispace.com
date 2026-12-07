import { Plus } from 'lucide-react'
import type { Faq as FaqItem } from '@/lib/marketing/content'

/** Accessible, JS-free accordion built on <details>. */
export default function Faq({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className="divide-y divide-ink/15 border-y border-ink/15">
      {items.map((item) => (
        <details key={item.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-left text-lg font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orbit [&::-webkit-details-marker]:hidden">
            {item.q}
            <Plus aria-hidden className="h-5 w-5 shrink-0 transition-transform group-open:rotate-45" />
          </summary>
          <p className="mt-3 max-w-3xl leading-relaxed text-ink-soft">{item.a}</p>
        </details>
      ))}
    </div>
  )
}
