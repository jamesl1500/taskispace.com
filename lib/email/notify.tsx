import { supabaseAdminClient } from '@/lib/supabase/auth'
import { SITE } from '@/lib/marketing/site'
import { sendEmail, type SendEmailResult } from './send'
import {
  NudgeEmail,
  PaymentFailedEmail,
  ProWelcomeEmail,
  WelcomeEmail,
  WorkspaceInvitationEmail,
} from './templates/app'

/**
 * High-level senders used by routes and services. Each one is safe to call
 * without awaiting its result: failures are logged, never thrown, so an email
 * problem can't break an invitation, a nudge or a payment webhook.
 */

const FAILED: SendEmailResult = { ok: false, error: 'Could not resolve recipient' }

interface Contact {
  email: string
  name: string | null
  /** False when the user switched off email notifications. */
  emailNotifications: boolean
}

async function contactForUser(userId: string): Promise<Contact | null> {
  try {
    const admin = supabaseAdminClient()
    const [{ data: authData }, { data: profile }, { data: prefs }] = await Promise.all([
      admin.auth.admin.getUserById(userId),
      admin.from('profiles').select('display_name, user_name').eq('id', userId).maybeSingle(),
      admin.from('notification_preferences').select('email_notifications').eq('user_id', userId).maybeSingle(),
    ])
    const email = authData?.user?.email
    if (!email) return null
    return {
      email,
      name: profile?.display_name || profile?.user_name || null,
      // No row yet means the default: on.
      emailNotifications: prefs?.email_notifications !== false,
    }
  } catch (error) {
    console.error('[email] Could not look up recipient:', error)
    return null
  }
}

export async function sendWorkspaceInvitationEmail(input: {
  to: string
  inviterName: string
  workspaceName: string
  role: string
  token: string
}): Promise<SendEmailResult> {
  const acceptUrl = `${SITE.url}/accept-invitation?token=${encodeURIComponent(input.token)}`
  return sendEmail({
    to: input.to,
    subject: `${input.inviterName} invited you to ${input.workspaceName} on Kanbanflo`,
    react: <WorkspaceInvitationEmail inviterName={input.inviterName} workspaceName={input.workspaceName} role={input.role} acceptUrl={acceptUrl} />,
    tags: [{ name: 'type', value: 'workspace-invitation' }],
  })
}

export async function sendWelcomeEmail(input: { to: string; name?: string | null; userId: string }): Promise<SendEmailResult> {
  return sendEmail({
    to: input.to,
    subject: 'Welcome to Kanbanflo',
    react: <WelcomeEmail name={input.name} appUrl={`${SITE.url}/timeline`} />,
    idempotencyKey: `welcome-${input.userId}`,
    tags: [{ name: 'type', value: 'welcome' }],
  })
}

export async function sendNudgeEmail(input: {
  toUserId: string
  fromName: string
  taskId?: string | null
  taskTitle?: string | null
  message?: string | null
  nudgeId?: string
}): Promise<SendEmailResult> {
  const contact = await contactForUser(input.toUserId)
  if (!contact) return FAILED
  if (!contact.emailNotifications) return { ok: false, skipped: true }

  return sendEmail({
    to: contact.email,
    subject: input.taskTitle ? `${input.fromName} nudged you about "${input.taskTitle}"` : `${input.fromName} sent you a nudge`,
    react: <NudgeEmail fromName={input.fromName} taskTitle={input.taskTitle} message={input.message} url={input.taskId ? `${SITE.url}/tasks/${input.taskId}` : `${SITE.url}/timeline`} preferencesUrl={`${SITE.url}/settings?tab=notifications`} />,
    idempotencyKey: input.nudgeId ? `nudge-${input.nudgeId}` : undefined,
    tags: [{ name: 'type', value: 'nudge' }],
  })
}

/** Sent from the Stripe webhook; `sessionId` makes a replayed event a no-op. */
export async function sendProWelcomeEmail(input: { userId: string; sessionId: string }): Promise<SendEmailResult> {
  const contact = await contactForUser(input.userId)
  if (!contact) return FAILED
  return sendEmail({
    to: contact.email,
    subject: "You're on Kanbanflo Pro",
    react: <ProWelcomeEmail name={contact.name} manageUrl={`${SITE.url}/settings?tab=subscription`} boardUrl={`${SITE.url}/timeline`} />,
    idempotencyKey: `pro-welcome-${input.sessionId}`,
    tags: [{ name: 'type', value: 'pro-welcome' }],
  })
}

/** Billing notices ignore the notification preference: the user needs to see them. */
export async function sendPaymentFailedEmail(input: { userId: string; invoiceId: string }): Promise<SendEmailResult> {
  const contact = await contactForUser(input.userId)
  if (!contact) return FAILED
  return sendEmail({
    to: contact.email,
    subject: "We couldn't process your Kanbanflo payment",
    react: <PaymentFailedEmail name={contact.name} updateUrl={`${SITE.url}/settings?tab=subscription`} />,
    idempotencyKey: `payment-failed-${input.invoiceId}`,
    tags: [{ name: 'type', value: 'payment-failed' }],
  })
}
