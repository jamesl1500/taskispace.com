// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

const hoisted = vi.hoisted(() => ({
  send: vi.fn(),
  user: { email: 'friend@example.com' } as { email: string | null } | null,
  profile: { display_name: 'Sam Rivera', user_name: 'sam' } as Record<string, string> | null,
  prefs: null as { email_notifications: boolean } | null,
}))

vi.mock('@/lib/email/send', () => ({ sendEmail: hoisted.send }))
vi.mock('@/lib/supabase/auth', () => ({
  supabaseAdminClient: () => ({
    auth: { admin: { getUserById: async () => ({ data: { user: hoisted.user } }) } },
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: table === 'profiles' ? hoisted.profile : hoisted.prefs }),
        }),
      }),
    }),
  }),
}))

import {
  sendNudgeEmail,
  sendPaymentFailedEmail,
  sendProWelcomeEmail,
  sendWelcomeEmail,
  sendWorkspaceInvitationEmail,
} from '@/lib/email/notify'

describe('email notifications', () => {
  beforeEach(() => {
    hoisted.send.mockReset().mockResolvedValue({ ok: true, id: 'e1' })
    hoisted.user = { email: 'friend@example.com' }
    hoisted.profile = { display_name: 'Sam Rivera', user_name: 'sam' }
    hoisted.prefs = null
  })

  it('sends a workspace invitation with a URL-safe accept link', async () => {
    await sendWorkspaceInvitationEmail({ to: 'new@x.co', inviterName: 'Maya', workspaceName: 'Launch', role: 'member', token: 'a b/c' })
    const arg = hoisted.send.mock.calls[0][0]
    expect(arg.to).toBe('new@x.co')
    expect(arg.subject).toBe('Maya invited you to Launch on Kanbanflo')
    expect(arg.react.props.acceptUrl).toBe('https://www.kanbanflo.com/accept-invitation?token=a%20b%2Fc')
  })

  it('sends one welcome email per user', async () => {
    await sendWelcomeEmail({ to: 'a@b.co', name: 'Sam', userId: 'u1' })
    expect(hoisted.send.mock.calls[0][0].idempotencyKey).toBe('welcome-u1')
  })

  it('emails a nudge to the recipient and links to the task', async () => {
    await sendNudgeEmail({ toUserId: 'u2', fromName: 'Maya', taskId: 't1', taskTitle: 'Ship it', nudgeId: 'n1' })
    const arg = hoisted.send.mock.calls[0][0]
    expect(arg.to).toBe('friend@example.com')
    expect(arg.subject).toContain('Ship it')
    expect(arg.react.props.url).toBe('https://www.kanbanflo.com/tasks/t1')
    expect(arg.idempotencyKey).toBe('nudge-n1')
  })

  it('respects a recipient who turned email notifications off', async () => {
    hoisted.prefs = { email_notifications: false }
    expect(await sendNudgeEmail({ toUserId: 'u2', fromName: 'Maya' })).toEqual({ ok: false, skipped: true })
    expect(hoisted.send).not.toHaveBeenCalled()
  })

  it('does nothing when the recipient has no email', async () => {
    hoisted.user = { email: null }
    const result = await sendNudgeEmail({ toUserId: 'u2', fromName: 'Maya' })
    expect(result.ok).toBe(false)
    expect(hoisted.send).not.toHaveBeenCalled()
  })

  it('keys billing emails to the Stripe object so replays are no-ops', async () => {
    await sendProWelcomeEmail({ userId: 'u1', sessionId: 'cs_1' })
    await sendPaymentFailedEmail({ userId: 'u1', invoiceId: 'in_1' })
    expect(hoisted.send.mock.calls[0][0].idempotencyKey).toBe('pro-welcome-cs_1')
    expect(hoisted.send.mock.calls[1][0].idempotencyKey).toBe('payment-failed-in_1')
  })

  it('sends payment-failed notices even when marketing email is off', async () => {
    hoisted.prefs = { email_notifications: false }
    await sendPaymentFailedEmail({ userId: 'u1', invoiceId: 'in_2' })
    expect(hoisted.send).toHaveBeenCalledOnce()
  })
})
