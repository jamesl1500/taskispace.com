import * as React from 'react'
import {
  NudgeEmail,
  PaymentFailedEmail,
  ProWelcomeEmail,
  WelcomeEmail,
  WorkspaceInvitationEmail,
} from './templates/app'
import {
  ConfirmSignupEmail,
  EmailChangeEmail,
  InviteUserEmail,
  MagicLinkEmail,
  ReauthenticationEmail,
  RecoveryEmail,
} from './templates/auth'

export interface EmailEntry {
  id: string
  subject: string
  element: React.ReactElement
  /** Supabase Auth template file name (supabase/templates/<file>), for auth emails. */
  supabaseTemplate?: string
  /** Supabase config key under [auth.email.template.<key>]. */
  supabaseKey?: string
}

const BASE = 'https://www.kanbanflo.com'

/** Every email, with sample data for previews and tests. */
export const EMAILS: readonly EmailEntry[] = [
  {
    id: 'workspace-invitation',
    subject: 'Maya invited you to Launch week on Kanbanflo',
    element: <WorkspaceInvitationEmail inviterName="Maya" workspaceName="Launch week" role="member" acceptUrl={`${BASE}/accept-invitation?token=sample`} />,
  },
  { id: 'welcome', subject: 'Welcome to Kanbanflo', element: <WelcomeEmail name="Sam Rivera" appUrl={`${BASE}/workspaces`} /> },
  {
    id: 'nudge',
    subject: 'Maya nudged you about “Record the demo walkthrough”',
    element: (
      <NudgeEmail fromName="Maya" taskTitle="Record the demo walkthrough" message="Demo’s due in 2h, you’ve got this" url={`${BASE}/tasks`} preferencesUrl={`${BASE}/settings?tab=notifications`} />
    ),
  },
  { id: 'pro-welcome', subject: 'You’re on Kanbanflo Pro', element: <ProWelcomeEmail name="Sam Rivera" manageUrl={`${BASE}/settings?tab=subscription`} boardUrl={`${BASE}/workspaces`} /> },
  { id: 'payment-failed', subject: 'Your Kanbanflo payment didn’t go through', element: <PaymentFailedEmail name="Sam Rivera" updateUrl={`${BASE}/settings?tab=subscription`} /> },

  { id: 'auth-confirmation', subject: 'Confirm your Kanbanflo account', element: <ConfirmSignupEmail />, supabaseTemplate: 'confirmation.html', supabaseKey: 'confirmation' },
  { id: 'auth-recovery', subject: 'Reset your Kanbanflo password', element: <RecoveryEmail />, supabaseTemplate: 'recovery.html', supabaseKey: 'recovery' },
  { id: 'auth-magic-link', subject: 'Your Kanbanflo sign-in link', element: <MagicLinkEmail />, supabaseTemplate: 'magic_link.html', supabaseKey: 'magic_link' },
  { id: 'auth-invite', subject: 'You’ve been invited to Kanbanflo', element: <InviteUserEmail />, supabaseTemplate: 'invite.html', supabaseKey: 'invite' },
  { id: 'auth-email-change', subject: 'Confirm your new Kanbanflo email', element: <EmailChangeEmail />, supabaseTemplate: 'email_change.html', supabaseKey: 'email_change' },
  { id: 'auth-reauthentication', subject: 'Your Kanbanflo confirmation code', element: <ReauthenticationEmail />, supabaseTemplate: 'reauthentication.html', supabaseKey: 'reauthentication' },
]
