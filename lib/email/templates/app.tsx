import * as React from 'react'
import { Callout, CtaButton, EmailLayout, FinePrint, Heading1, LinkFallback, Paragraph } from './Layout'

const first = (name?: string | null) => (name?.trim() ? name.trim().split(/\s+/)[0] : 'there')

/* ------------------------------------------------------------------ */

export interface WorkspaceInvitationProps {
  inviterName: string
  workspaceName: string
  role: string
  acceptUrl: string
  expiresInDays?: number
}

export function WorkspaceInvitationEmail({ inviterName, workspaceName, role, acceptUrl, expiresInDays = 7 }: WorkspaceInvitationProps) {
  return (
    <EmailLayout preview={`${inviterName} invited you to ${workspaceName} on Kanbanflo`}>
      <Heading1>You’re invited to {workspaceName}</Heading1>
      <Paragraph>
        <strong>{inviterName}</strong> invited you to join their workspace on Kanbanflo, the Kanban board where people nudge each other to done.
      </Paragraph>
      <Callout tone="paper">
        {workspaceName} · joining as {role}
      </Callout>
      <CtaButton href={acceptUrl}>Accept invitation</CtaButton>
      <FinePrint>
        This invitation expires in {expiresInDays} days. Don’t know {inviterName}? You can safely ignore this email.
      </FinePrint>
      <LinkFallback href={acceptUrl} />
    </EmailLayout>
  )
}

/* ------------------------------------------------------------------ */

export interface WelcomeProps {
  name?: string | null
  appUrl: string
}

export function WelcomeEmail({ name, appUrl }: WelcomeProps) {
  return (
    <EmailLayout preview="Your board is ready. Here’s how to get going.">
      <Heading1>Welcome to Kanbanflo, {first(name)}.</Heading1>
      <Paragraph>Your account is ready. Three things worth doing first:</Paragraph>
      <Paragraph>
        <strong>1. Make a board.</strong> Every workspace is a Kanban board: lists are columns, tasks are cards you drag as work moves.
        <br />
        <strong>2. Bring a friend.</strong> Share a workspace, then send a nudge when something’s due. It works better with a witness.
        <br />
        <strong>3. Ask Jarvis.</strong> Tell the AI planner what’s on your mind and it will turn it into cards.
      </Paragraph>
      <CtaButton href={appUrl}>Open my board</CtaButton>
      <FinePrint>Just reply to this email if you get stuck.</FinePrint>
    </EmailLayout>
  )
}

/* ------------------------------------------------------------------ */

export interface NudgeProps {
  fromName: string
  taskTitle?: string | null
  message?: string | null
  url: string
  preferencesUrl: string
}

export function NudgeEmail({ fromName, taskTitle, message, url, preferencesUrl }: NudgeProps) {
  return (
    <EmailLayout preview={taskTitle ? `${fromName} nudged you about “${taskTitle}”` : `${fromName} sent you a nudge`} preferencesUrl={preferencesUrl}>
      <Heading1>{fromName} nudged you 👋</Heading1>
      <Paragraph>
        {taskTitle ? (
          <>
            A friendly tap on the shoulder about <strong>{taskTitle}</strong>.
          </>
        ) : (
          <>A friendly tap on the shoulder. Time to check your board.</>
        )}
      </Paragraph>
      {message && <Callout tone="mint">“{message}”</Callout>}
      <CtaButton href={url}>{taskTitle ? 'Open the task' : 'Open my board'}</CtaButton>
    </EmailLayout>
  )
}

/* ------------------------------------------------------------------ */

export interface ProWelcomeProps {
  name?: string | null
  manageUrl: string
  boardUrl: string
}

export function ProWelcomeEmail({ name, manageUrl, boardUrl }: ProWelcomeProps) {
  return (
    <EmailLayout preview="Pro is active. Unlimited tasks, workspaces and Jarvis.">
      <Heading1>You’re on Pro, {first(name)}.</Heading1>
      <Paragraph>
        Thanks for upgrading. Unlimited tasks and workspaces, unlimited friends and nudges, and more room for Jarvis are all switched on.
      </Paragraph>
      <CtaButton href={boardUrl}>Back to my board</CtaButton>
      <FinePrint>
        Stripe emails your receipt separately. You can change your plan, update your card or cancel any time from{' '}
        <a href={manageUrl} style={{ color: '#344054' }}>
          your subscription settings
        </a>
        .
      </FinePrint>
    </EmailLayout>
  )
}

/* ------------------------------------------------------------------ */

export interface PaymentFailedProps {
  name?: string | null
  updateUrl: string
}

export function PaymentFailedEmail({ name, updateUrl }: PaymentFailedProps) {
  return (
    <EmailLayout preview="We couldn’t process your latest payment.">
      <Heading1>Your payment didn’t go through</Heading1>
      <Paragraph>
        Hi {first(name)}, we couldn’t charge your card for your Kanbanflo Pro subscription. It happens: a card expires, or the bank says no.
      </Paragraph>
      <Callout tone="signal">Update your payment method to keep Pro active.</Callout>
      <CtaButton href={updateUrl}>Update payment method</CtaButton>
      <FinePrint>Stripe will retry the charge automatically. If it keeps failing, your account moves back to the free plan; your boards and tasks stay safe.</FinePrint>
    </EmailLayout>
  )
}
