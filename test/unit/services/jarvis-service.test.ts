import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createSupabaseMock } from '../../helpers/supabase-mock'
import { JarvisService } from '@/lib/services/jarvis-service'

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  betaCreate: vi.fn(),
  db: null as null | { from: (t: string) => unknown },
}))

vi.mock('@anthropic-ai/sdk', () => ({
  default: class {
    messages = { create: (...args: unknown[]) => mocks.create(...args) }
    beta = { messages: { create: (...args: unknown[]) => mocks.betaCreate(...args) } }
  },
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: 'user1' } }, error: null }) },
    from: (t: string) => mocks.db?.from(t),
  }),
}))

function setup(recent: unknown[] = []) {
  const mock = createSupabaseMock({
    jarvis_conversations: { data: { id: 'c1', user_id: 'user1', title: 't' } },
    jarvis_messages: { data: recent },
  })
  mocks.db = mock
  return mock
}

const notATask = {
  stop_reason: 'end_turn',
  content: [{ type: 'text', text: '{"isTaskCreation": false}' }],
}

function reply(text: string, extra: Record<string, unknown> = {}) {
  return {
    stop_reason: 'end_turn',
    content: [
      { type: 'thinking', thinking: '' },
      { type: 'text', text },
    ],
    usage: { input_tokens: 40, output_tokens: 10 },
    ...extra,
  }
}

describe('JarvisService (Anthropic)', () => {
  beforeEach(() => {
    mocks.create.mockReset().mockResolvedValue(notATask)
    mocks.betaCreate.mockReset().mockResolvedValue(reply('Hello there'))
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  it('answers with Claude Sonnet 5.5 and no unsupported sampling params', async () => {
    setup()
    const result = await new JarvisService().sendMessage('hi', 'c1')

    expect(result.reply).toBe('Hello there')
    const params = mocks.betaCreate.mock.calls[0][0]
    expect(params.model).toBe('claude-sonnet-5-5')
    expect(params).not.toHaveProperty('temperature')
    expect(params.output_config).toEqual({ effort: 'low' })
    expect(params.fallbacks).toBe('default')
    expect(params.system).toContain('You are Jarvis')
  })

  it('sends only user/assistant turns, starting with a user turn', async () => {
    // Newest first, as the query returns them: window starts on an assistant reply.
    setup([
      { role: 'user', content: 'second question' },
      { role: 'assistant', content: 'first answer' },
    ])
    await new JarvisService().sendMessage('next', 'c1')

    const { messages } = mocks.betaCreate.mock.calls[0][0]
    expect(messages[0].role).toBe('user')
    expect(messages.every((m: { role: string }) => m.role === 'user' || m.role === 'assistant')).toBe(true)
    expect(messages.at(-1)).toEqual({ role: 'user', content: 'next' })
  })

  it('records real token usage from the response', async () => {
    const { builders } = setup()
    await new JarvisService().sendMessage('hi', 'c1')

    const inserts = builders.jarvis_messages.calls.filter((c) => c.method === 'insert')
    const assistantInsert = inserts.map((c) => c.args[0] as { role: string; tokens_used: number }).find((r) => r.role === 'assistant')
    expect(assistantInsert?.tokens_used).toBe(50)
  })

  it('returns a safe message when the model refuses', async () => {
    setup()
    mocks.betaCreate.mockResolvedValue(reply('', { stop_reason: 'refusal', content: [] }))
    const result = await new JarvisService().sendMessage('hi', 'c1')
    expect(result.reply).toMatch(/can't help/)
  })

  it('does not create a task when intent parsing fails', async () => {
    setup()
    mocks.create.mockRejectedValue(new Error('boom'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const result = await new JarvisService().sendMessage('hi', 'c1')
    expect(result.taskCreated).toBeNull()
    expect(mocks.betaCreate).toHaveBeenCalledTimes(1)
  })

  it('parses task intent with structured output at low effort', async () => {
    setup()
    await new JarvisService().sendMessage('hi', 'c1')
    const params = mocks.create.mock.calls[0][0]
    expect(params.model).toBe('claude-sonnet-5-5')
    expect(params.output_config.format.type).toBe('json_schema')
    expect(params.output_config.effort).toBe('low')
  })
})
