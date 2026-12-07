import * as React from 'react'
import { Callout, CtaButton, EmailLayout, FinePrint, Heading1, LinkFallback, Paragraph } from './Layout'

/**
 * Supabase Auth emails. Props default to Supabase's Go-template tokens, so
 * rendering them with no props yields the HTML you paste into Supabase
 * (see docs/EMAIL.md and `npm run email:build`).
 */
export const AUTH_TOKENS = {
  url: '{{ .ConfirmationURL }}',
  email: '{{ .Email }}',
  newEmail: '{{ .NewEmail }}',
  code: '{{ .Token }}',
} as const

export function ConfirmSignupEmail({ url = AUTH_TOKENS.url }: { url?: string }) {
  return (
    <EmailLayout preview="Confirm your email to start using Kanbanflo.">
      <Heading1>Confirm your email</Heading1>
      <Paragraph>Welcome to Kanbanflo. One click and your board is ready.</Paragraph>
      <CtaButton href={url}>Confirm my email</CtaButton>
      <FinePrint>If you didn’t create an account, you can ignore this email.</FinePrint>
      <LinkFallback href={url} />
    </EmailLayout>
  )
}

export function RecoveryEmail({ url = AUTH_TOKENS.url }: { url?: string }) {
  return (
    <EmailLayout preview="Reset your Kanbanflo password.">
      <Heading1>Reset your password</Heading1>
      <Paragraph>We got a request to reset the password for your Kanbanflo account. This link works once and expires soon.</Paragraph>
      <CtaButton href={url}>Choose a new password</CtaButton>
      <FinePrint>Didn’t ask for this? Ignore this email and your password stays the same.</FinePrint>
      <LinkFallback href={url} />
    </EmailLayout>
  )
}

export function MagicLinkEmail({ url = AUTH_TOKENS.url }: { url?: string }) {
  return (
    <EmailLayout preview="Your Kanbanflo sign-in link.">
      <Heading1>Your sign-in link</Heading1>
      <Paragraph>Tap the button to sign in to Kanbanflo. No password needed.</Paragraph>
      <CtaButton href={url}>Sign in</CtaButton>
      <FinePrint>If you didn’t request this, you can ignore it.</FinePrint>
      <LinkFallback href={url} />
    </EmailLayout>
  )
}

export function InviteUserEmail({ url = AUTH_TOKENS.url }: { url?: string }) {
  return (
    <EmailLayout preview="You’ve been invited to Kanbanflo.">
      <Heading1>You’ve been invited</Heading1>
      <Paragraph>Someone invited you to Kanbanflo, the Kanban board that nudges you to done. Accept to set up your account.</Paragraph>
      <CtaButton href={url}>Accept invite</CtaButton>
      <LinkFallback href={url} />
    </EmailLayout>
  )
}

export function EmailChangeEmail({ url = AUTH_TOKENS.url, email = AUTH_TOKENS.email, newEmail = AUTH_TOKENS.newEmail }: { url?: string; email?: string; newEmail?: string }) {
  return (
    <EmailLayout preview="Confirm your new email address.">
      <Heading1>Confirm your new email</Heading1>
      <Paragraph>
        You asked to change your Kanbanflo email from <strong>{email}</strong> to <strong>{newEmail}</strong>.
      </Paragraph>
      <CtaButton href={url}>Confirm change</CtaButton>
      <FinePrint>If this wasn’t you, secure your account by resetting your password.</FinePrint>
      <LinkFallback href={url} />
    </EmailLayout>
  )
}

export function ReauthenticationEmail({ code = AUTH_TOKENS.code }: { code?: string }) {
  return (
    <EmailLayout preview="Your Kanbanflo confirmation code.">
      <Heading1>Confirm it’s you</Heading1>
      <Paragraph>Enter this code to continue:</Paragraph>
      <Callout tone="paper">
        <span style={{ fontSize: 28, letterSpacing: 6, fontWeight: 800 }}>{code}</span>
      </Callout>
      <FinePrint>The code expires shortly. If you didn’t request it, ignore this email.</FinePrint>
    </EmailLayout>
  )
}
