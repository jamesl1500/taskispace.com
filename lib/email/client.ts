import { Resend } from 'resend'

let client: Resend | null = null

/** True when a Resend API key is configured. Without one, sending is skipped. */
export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim())
}

export function getResend(): Resend | null {
  if (client) return client
  const key = process.env.RESEND_API_KEY?.trim()
  if (!key) return null
  client = new Resend(key)
  return client
}
