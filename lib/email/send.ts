import type { ReactElement } from 'react'
import { render } from '@react-email/render'
import { getResend } from './client'
import { emailConfig } from './config'

export interface SendEmailOptions {
  to: string | string[]
  subject: string
  react: ReactElement
  /** Stops retries (e.g. a replayed Stripe webhook) from sending the same email twice. */
  idempotencyKey?: string
  /** Resend tags: letters, numbers, underscores and dashes only. */
  tags?: { name: string; value: string }[]
}

export interface SendEmailResult {
  ok: boolean
  /** True when no RESEND_API_KEY is set; nothing was sent. */
  skipped?: boolean
  id?: string
  error?: string
}

/**
 * Renders a template to HTML + plain text and sends it with Resend.
 *
 * Never throws: email is a side effect of other actions (an invitation, a
 * payment) and must not make those fail. Callers can inspect the result.
 */
export async function sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  const resend = getResend()
  if (!resend) {
    console.warn(`[email] RESEND_API_KEY not set; skipped "${options.subject}"`)
    return { ok: false, skipped: true }
  }

  try {
    const config = emailConfig()
    const [html, text] = await Promise.all([
      render(options.react),
      render(options.react, { plainText: true }),
    ])

    const { data, error } = await resend.emails.send(
      {
        from: config.from,
        to: options.to,
        subject: options.subject,
        html,
        text,
        ...(config.replyTo ? { replyTo: config.replyTo } : {}),
        ...(options.tags ? { tags: options.tags } : {}),
      },
      options.idempotencyKey ? { idempotencyKey: options.idempotencyKey } : undefined
    )

    if (error) {
      console.error('[email] Resend rejected the message:', error)
      return { ok: false, error: error.message }
    }
    return { ok: true, id: data?.id }
  } catch (error) {
    console.error('[email] Failed to send:', error)
    return { ok: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
