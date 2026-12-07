import type { Metadata } from 'next'
import LegalPage from '@/components/marketing/LegalPage'
import { buildMetadata } from '@/lib/marketing/seo'
import { SITE } from '@/lib/marketing/site'

export const metadata: Metadata = buildMetadata({
  title: 'Privacy Policy',
  description: 'How TaskiSpace collects, uses and protects your information.',
  path: '/privacy',
})

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 6, 2026">
      <p>
        This policy explains what information {SITE.name} collects, why, and the choices you have. We aim to collect the
        minimum we need to run the service.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li><strong>Account information:</strong> your email address, username, display name and avatar.</li>
        <li><strong>Content you create:</strong> workspaces, lists, tasks, comments, conversations, timeline posts and nudges.</li>
        <li><strong>Billing information:</strong> handled by Stripe. We never see or store your full card number.</li>
        <li><strong>Usage data:</strong> basic, privacy-friendly analytics about page views and feature usage, and first-touch campaign (UTM) parameters.</li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To provide, secure and improve the service.</li>
        <li>To process payments and manage your subscription.</li>
        <li>To send transactional email such as verification and password reset.</li>
        <li>To power Jarvis: messages you send to Jarvis, and the task context needed to answer, are sent to our AI provider to generate a response.</li>
      </ul>

      <h2>Service providers</h2>
      <p>We rely on trusted processors to operate {SITE.name}: Supabase (authentication, database and storage), Stripe (payments), Anthropic (Jarvis AI features) and, when enabled, Plausible (analytics). These providers process data only on our behalf.</p>

      <h2>Sharing</h2>
      <p>Your content is private by default. It is visible to others only when you share a list, workspace or post with them. We do not sell your personal information.</p>

      <h2>Retention and deletion</h2>
      <p>We keep your information while your account is active. You can delete content at any time and may request account deletion, after which we remove your personal data except where we must retain it by law.</p>

      <h2>Your rights</h2>
      <p>Depending on where you live, you may have rights to access, correct, export or delete your personal information. {SITE.contactEmail ? <>Contact us at <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> to exercise them.</> : <>Contact us through <a href={SITE.creator.url}>{SITE.creator.name}</a> to exercise them.</>}</p>

      <h2>Cookies</h2>
      <p>We use essential cookies to keep you signed in. Analytics, if enabled, are cookieless.</p>

      <h2>Changes</h2>
      <p>We may update this policy and will change the date above when we do.</p>
    </LegalPage>
  )
}
