import { SITE } from '../marketing/site'

/**
 * Sender + link configuration for transactional email.
 *
 * EMAIL_FROM must use a domain verified in Resend (SPF + DKIM), e.g.
 *   EMAIL_FROM="Kanbanflo <notifications@kanbanflo.com>"
 */
export function emailConfig() {
  return {
    from: process.env.EMAIL_FROM?.trim() || `${SITE.name} <notifications@kanbanflo.com>`,
    replyTo: process.env.EMAIL_REPLY_TO?.trim() || SITE.contactEmail || undefined,
    baseUrl: SITE.url,
    logoUrl: `${SITE.url}/email/logo.png`,
  }
}

export const EMAIL_BRAND = {
  ink: '#101828',
  inkSoft: '#344054',
  muted: '#667085',
  paper: '#faf7f2',
  paperDeep: '#f1ebe0',
  signal: '#ff5b3a',
  orbit: '#5b4bff',
  mint: '#2dd4a7',
  // Email clients can't load web fonts reliably, so use a bold system stack.
  displayFont: "'Trebuchet MS', 'Segoe UI', Helvetica, Arial, sans-serif",
  bodyFont: "'Segoe UI', Helvetica, Arial, sans-serif",
} as const
