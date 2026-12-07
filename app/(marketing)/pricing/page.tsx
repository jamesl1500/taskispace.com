import type { Metadata } from 'next'
import PricingTable from '@/components/marketing/PricingTable'
import Faq from '@/components/marketing/Faq'
import JsonLd from '@/components/marketing/JsonLd'
import { FAQS } from '@/lib/marketing/content'
import { breadcrumbJsonLd, buildMetadata, faqJsonLd, softwareApplicationJsonLd } from '@/lib/marketing/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Pricing: free to start, $5/month for Pro',
  description:
    'TaskiSpace is free for up to 50 tasks, shared lists and Jarvis. Go Pro for $5/month (or $60/year) for unlimited tasks, workspaces and AI planning.',
  path: '/pricing',
})

export default function PricingPage() {
  const pricingFaqs = FAQS.filter((f) => /free|cost|nudge|team/i.test(f.q))
  return (
    <>
      <JsonLd
        data={[
          softwareApplicationJsonLd(),
          faqJsonLd(pricingFaqs),
          breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Pricing', path: '/pricing' }]),
        ]}
      />
      <section className="mk-grain border-b border-ink/10">
        <div className="mx-auto max-w-6xl px-5 pb-24 pt-16 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-orbit">Simple pricing</p>
          <h1 className="mx-auto mt-4 max-w-3xl font-display text-5xl font-extrabold leading-tight sm:text-6xl">
            Start free. Pay only when you outgrow it.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-xl text-ink-soft">No credit card to start. Cancel Pro any time.</p>
          <div className="mt-14">
            <PricingTable />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-4xl px-5 py-24">
        <h2 className="font-display text-4xl font-bold">Pricing questions</h2>
        <div className="mt-10">
          <Faq items={pricingFaqs} />
        </div>
      </section>
    </>
  )
}
