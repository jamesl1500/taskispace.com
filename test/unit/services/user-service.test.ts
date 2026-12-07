import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createSupabaseMock } from '../../helpers/supabase-mock'
import { UserService } from '@/lib/services/user-service'

const state = vi.hoisted(() => ({ mock: null as null | { from: (t: string) => unknown } }))

vi.mock('@/lib/supabase/auth', () => ({
  supabaseAdminClient: () => ({ from: (t: string) => state.mock?.from(t) }),
}))

async function load(tables: Parameters<typeof createSupabaseMock>[0]) {
  const mock = createSupabaseMock(tables)
  state.mock = mock
  return { service: new UserService(), ...mock }
}

describe('UserService', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('fetches a profile by id', async () => {
    const { service, builders } = await load({ profiles: { data: { id: 'user1' } } })
    await expect(service.getUserById('user1')).resolves.toEqual({ id: 'user1' })
    expect(builders.profiles.calls).toContainEqual({ method: 'eq', args: ['id', 'user1'] })
  })

  it('throws when the profile lookup fails', async () => {
    const { service } = await load({ profiles: { error: { message: 'User not found' } } })
    await expect(service.getUserById('missing')).rejects.toEqual({ message: 'User not found' })
  })

  it('updates a user record', async () => {
    const { service, builders } = await load({ users: { data: { id: 'user1' } } })
    await service.updateUserProfile('user1', { name: 'New' })
    expect(builders.users.calls[0]).toEqual({ method: 'update', args: [{ name: 'New' }] })
  })

  it('throws when an update fails', async () => {
    const { service } = await load({ users: { error: new Error('denied') } })
    await expect(service.updateUserProfile('u', { name: 'x' })).rejects.toThrow('denied')
  })

  it('deletes a user record', async () => {
    const { service, builders } = await load({ users: {} })
    await service.deleteUser('user1')
    expect(builders.users.calls.map((c) => c.method)).toEqual(['delete', 'eq'])
  })

  it('throws when a delete fails', async () => {
    const { service } = await load({ users: { error: new Error('nope') } })
    await expect(service.deleteUser('u')).rejects.toThrow('nope')
  })
})
