import * as React from 'react'
import { Body, Button, Container, Head, Html, Img, Link, Preview, Section, Text } from '@react-email/components'
import { EMAIL_BRAND as B, emailConfig } from '../config'

/**
 * Shared Kanbanflo email chrome: paper background, ink-bordered white card with a
 * hard "offset" bottom edge, coral pill button. Mirrors the website's neo-brutalist
 * look using only styles that survive Gmail, Outlook and Apple Mail.
 */

interface LayoutProps {
  /** Inbox preview text. */
  preview: string
  children: React.ReactNode
  /** Link to notification settings, shown for non-essential email. */
  preferencesUrl?: string
}

export function EmailLayout({ preview, children, preferencesUrl }: LayoutProps) {
  const { baseUrl, logoUrl } = emailConfig()
  return (
    <Html lang="en">
      <Head>
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />
      </Head>
      <Preview>{preview}</Preview>
      <Body style={{ margin: 0, padding: '32px 12px', backgroundColor: B.paper, fontFamily: B.bodyFont, color: B.ink }}>
        <Container style={{ maxWidth: 560, margin: '0 auto' }}>
          <Section style={{ paddingBottom: 20 }}>
            <Link href={baseUrl} style={{ textDecoration: 'none' }}>
              <table role="presentation" cellPadding={0} cellSpacing={0} style={{ borderCollapse: 'collapse' }}>
                <tbody>
                  <tr>
                    <td style={{ paddingRight: 10, verticalAlign: 'middle' }}>
                      <Img src={logoUrl} width={40} height={40} alt="Kanbanflo" style={{ display: 'block', borderRadius: 12 }} />
                    </td>
                    <td style={{ verticalAlign: 'middle' }}>
                      <span style={{ fontFamily: B.displayFont, fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px', color: B.ink }}>
                        Kanban<span style={{ color: B.signal }}>flo</span>
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </Link>
          </Section>

          <Section
            style={{
              backgroundColor: '#ffffff',
              border: `2px solid ${B.ink}`,
              borderBottom: `6px solid ${B.ink}`,
              borderRadius: 20,
              padding: '32px 28px',
            }}
          >
            {children}
          </Section>

          <Section style={{ paddingTop: 24, textAlign: 'center' }}>
            <Text style={{ margin: 0, fontSize: 13, lineHeight: '20px', color: B.muted }}>
              The Kanban board that nudges you to done.
            </Text>
            {preferencesUrl && (
              <Text style={{ margin: '8px 0 0', fontSize: 13, lineHeight: '20px', color: B.muted }}>
                You get this because of your{' '}
                <Link href={preferencesUrl} style={{ color: B.inkSoft, textDecoration: 'underline' }}>
                  notification settings
                </Link>
                .
              </Text>
            )}
            <Text style={{ margin: '12px 0 0', fontSize: 12, lineHeight: '18px', color: B.muted }}>
              Kanbanflo · Created by{' '}
              <Link href="https://www.foundryframe.com" style={{ color: B.inkSoft, textDecoration: 'underline' }}>
                Foundry Frame
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

export function Heading1({ children }: { children: React.ReactNode }) {
  return (
    <Text style={{ margin: '0 0 12px', fontFamily: B.displayFont, fontSize: 28, lineHeight: '34px', fontWeight: 800, letterSpacing: '-0.5px', color: B.ink }}>
      {children}
    </Text>
  )
}

export function Paragraph({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <Text style={{ margin: '0 0 16px', fontSize: 16, lineHeight: '26px', color: muted ? B.muted : B.inkSoft }}>{children}</Text>
  )
}

export function CtaButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Section style={{ margin: '8px 0 20px' }}>
      <Button
        href={href}
        style={{
          backgroundColor: B.signal,
          color: B.ink,
          fontFamily: B.displayFont,
          fontSize: 16,
          fontWeight: 800,
          textDecoration: 'none',
          display: 'inline-block',
          padding: '14px 28px',
          borderRadius: 999,
          border: `2px solid ${B.ink}`,
          borderBottom: `5px solid ${B.ink}`,
        }}
      >
        {children}
      </Button>
    </Section>
  )
}

/** A highlighted quote/aside block (a nudge message, a role, a code). */
export function Callout({ children, tone = 'mint' }: { children: React.ReactNode; tone?: 'mint' | 'signal' | 'paper' }) {
  const bg = tone === 'mint' ? 'rgba(45,212,167,0.18)' : tone === 'signal' ? 'rgba(255,91,58,0.12)' : B.paperDeep
  return (
    <Section style={{ margin: '4px 0 20px', backgroundColor: bg, border: `2px solid ${B.ink}`, borderRadius: 14, padding: '14px 16px' }}>
      <Text style={{ margin: 0, fontSize: 16, lineHeight: '24px', fontWeight: 600, color: B.ink }}>{children}</Text>
    </Section>
  )
}

export function FinePrint({ children }: { children: React.ReactNode }) {
  return <Text style={{ margin: '8px 0 0', fontSize: 13, lineHeight: '20px', color: B.muted }}>{children}</Text>
}

/** Fallback link for clients that block buttons. */
export function LinkFallback({ href }: { href: string }) {
  return (
    <FinePrint>
      Button not working? Paste this link into your browser:
      <br />
      <Link href={href} style={{ color: B.orbit, wordBreak: 'break-all' }}>
        {href}
      </Link>
    </FinePrint>
  )
}
