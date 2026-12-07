import type { Metadata } from 'next'
import LegalPage from '@/components/marketing/LegalPage'
import { buildMetadata } from '@/lib/marketing/seo'
import { SITE } from '@/lib/marketing/site'

export const metadata: Metadata = buildMetadata({
  title: 'Terms of Service',
  description: 'The terms that govern your use of TaskiSpace.',
  path: '/terms',
})

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="December 6, 2026">
      <p>By creating an account or using {SITE.name}, you agree to these terms.</p>

      <h2>Your account</h2>
      <p>You’re responsible for your account and for keeping your credentials secure. You must provide accurate information and be old enough to form a binding contract where you live.</p>

      <h2>Acceptable use</h2>
      <ul>
        <li>Don’t use the service to harass others, including through nudges, messages or posts.</li>
        <li>Don’t attempt to disrupt, probe or reverse engineer the service, or access data that isn’t yours.</li>
        <li>Don’t upload unlawful content or content you don’t have the right to share.</li>
      </ul>

      <h2>Your content</h2>
      <p>You own what you create. You grant us a limited license to host and display it as needed to operate the service, including showing it to people you choose to share it with.</p>

      <h2>Jarvis (AI features)</h2>
      <p>Jarvis generates suggestions using AI and can make mistakes. Review anything it proposes before relying on it. You remain responsible for tasks created from its suggestions.</p>

      <h2>Subscriptions and billing</h2>
      <p>Pro is billed monthly or yearly through Stripe and renews automatically until canceled. You can cancel any time from your settings; access continues until the end of the paid period. Fees are otherwise non-refundable unless required by law.</p>

      <h2>Termination</h2>
      <p>You may stop using {SITE.name} at any time. We may suspend accounts that violate these terms.</p>

      <h2>Disclaimers and liability</h2>
      <p>The service is provided “as is” without warranties. To the extent permitted by law, we’re not liable for indirect or consequential damages arising from your use of the service.</p>

      <h2>Changes</h2>
      <p>We may update these terms and will change the date above when we do. Continued use means you accept the updated terms.</p>

      <h2>Contact</h2>
      <p>{SITE.contactEmail ? <>Questions? <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.</> : <>Questions? Reach us through <a href={SITE.creator.url}>{SITE.creator.name}</a>.</>}</p>
    </LegalPage>
  )
}
