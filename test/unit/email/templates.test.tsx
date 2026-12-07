// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { render } from '@react-email/render'
import { EMAILS } from '@/lib/email/registry'

describe('email templates', () => {
  it('registers every email with a subject', () => {
    expect(EMAILS.length).toBeGreaterThanOrEqual(11)
    for (const email of EMAILS) expect(email.subject.length).toBeGreaterThan(5)
    expect(new Set(EMAILS.map((e) => e.id)).size).toBe(EMAILS.length)
  })

  describe.each(EMAILS.map((e) => [e.id, e] as const))('%s', (_id, email) => {
    it('renders branded HTML with the Foundry Frame credit', async () => {
      const html = await render(email.element)
      expect(html).toContain('Kanbanflo')
      expect(html).toContain('https://www.foundryframe.com')
      expect(html).toContain('#101828') // brand ink
      expect(html).not.toMatch(/undefined|\[object Object\]|NaN/)
    })

    it('renders a plain-text alternative', async () => {
      const text = await render(email.element, { plainText: true })
      expect(text.length).toBeGreaterThan(40)
      expect(text).not.toContain('<table')
    })
  })

  it('keeps Supabase Go template tokens intact in auth emails', async () => {
    const auth = EMAILS.filter((e) => e.supabaseTemplate)
    expect(auth.map((e) => e.supabaseKey).sort()).toEqual(
      ['confirmation', 'email_change', 'invite', 'magic_link', 'reauthentication', 'recovery']
    )
    for (const email of auth) {
      const html = await render(email.element)
      expect(html, email.id).toMatch(/\{\{ \.(ConfirmationURL|Token|SiteURL) \}\}/)
    }
  })
})
