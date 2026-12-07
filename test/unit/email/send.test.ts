// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'

const sendMock = vi.fn()
vi.mock('resend', () => ({
  Resend: class {
    emails = { send: sendMock }
  },
}))

const element = createElement('p', null, 'Hello from Kanbanflo')

async function load() {
  vi.resetModules()
  return import('@/lib/email/send')
}

describe('sendEmail', () => {
  beforeEach(() => {
    sendMock.mockReset()
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('skips quietly without RESEND_API_KEY', async () => {
    vi.stubEnv('RESEND_API_KEY', '')
    const { sendEmail } = await load()
    const result = await sendEmail({ to: 'a@b.co', subject: 'Hi', react: element })
    expect(result).toEqual({ ok: false, skipped: true })
    expect(sendMock).not.toHaveBeenCalled()
  })

  it('sends html + text with the configured sender and idempotency key', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test')
    vi.stubEnv('EMAIL_FROM', 'Kanbanflo <hello@kanbanflo.com>')
    sendMock.mockResolvedValue({ data: { id: 'email_1' }, error: null })
    const { sendEmail } = await load()

    const result = await sendEmail({
      to: 'a@b.co',
      subject: 'Hi',
      react: element,
      idempotencyKey: 'k-1',
      tags: [{ name: 'type', value: 'test' }],
    })

    expect(result).toEqual({ ok: true, id: 'email_1' })
    const [payload, options] = sendMock.mock.calls[0]
    expect(payload).toMatchObject({ from: 'Kanbanflo <hello@kanbanflo.com>', to: 'a@b.co', subject: 'Hi' })
    expect(payload.html).toContain('Hello from Kanbanflo')
    expect(payload.text).toContain('Hello from Kanbanflo')
    expect(payload.tags).toEqual([{ name: 'type', value: 'test' }])
    expect(options).toEqual({ idempotencyKey: 'k-1' })
  })

  it('reports a Resend rejection without throwing', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test')
    sendMock.mockResolvedValue({ data: null, error: { message: 'domain not verified' } })
    const { sendEmail } = await load()
    expect(await sendEmail({ to: 'a@b.co', subject: 'Hi', react: element })).toEqual({ ok: false, error: 'domain not verified' })
  })

  it('never throws when the client blows up', async () => {
    vi.stubEnv('RESEND_API_KEY', 're_test')
    sendMock.mockRejectedValue(new Error('network down'))
    const { sendEmail } = await load()
    expect(await sendEmail({ to: 'a@b.co', subject: 'Hi', react: element })).toEqual({ ok: false, error: 'network down' })
  })
})
