import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createSupabaseMock } from '../../helpers/supabase-mock'
import { WorkspaceService } from '@/lib/services/workspace-service'

const state = vi.hoisted(() => ({ mock: null as null | { from: (t: string) => unknown } }))

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ from: (t: string) => state.mock?.from(t) }),
}))

async function load(tables: Parameters<typeof createSupabaseMock>[0]) {
  const mock = createSupabaseMock(tables)
  state.mock = mock
  return { service: new WorkspaceService(), ...mock }
}

const workspaces = [
  { id: 'ws1', name: 'Mine', owner_id: 'user1' },
  { id: 'ws2', name: 'Team', owner_id: 'user1' },
]

describe('WorkspaceService', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  it('lists a user\'s workspaces with their lists and tasks attached', async () => {
    const { service, builders } = await load({
      workspaces: { data: structuredClone(workspaces) },
      lists: { data: [{ id: 'l1' }] },
      tasks: { data: [{ id: 't1' }, { id: 't2' }] },
    })
    const result = await service.getWorkspaces('user1')

    expect(result).toHaveLength(2)
    expect((result[0] as unknown as { lists: unknown[] }).lists).toHaveLength(1)
    expect((result[0] as unknown as { tasks: unknown[] }).tasks).toHaveLength(2)
    expect(builders.workspaces.calls).toContainEqual({ method: 'eq', args: ['owner_id', 'user1'] })
  })

  it('sorts by the requested column and direction', async () => {
    const { service, builders } = await load({ workspaces: { data: [] } })
    await service.getWorkspaces('user1', { sortBy: 'name', sortOrder: 'asc' } as never)
    expect(builders.workspaces.calls).toContainEqual({
      method: 'order',
      args: ['name', { ascending: true }],
    })
  })

  it('returns an empty list when there are no workspaces', async () => {
    const { service } = await load({ workspaces: { data: null } })
    await expect(service.getWorkspaces('user1')).resolves.toEqual([])
  })

  it('wraps database errors', async () => {
    const { service } = await load({ workspaces: { error: { message: 'Database error' } } })
    await expect(service.getWorkspaces('user1')).rejects.toThrow('Failed to fetch workspaces: Database error')
  })

  it('scopes single workspace lookups to the owner', async () => {
    const { service, builders } = await load({ workspaces: { data: workspaces[0] } })
    await expect(service.getWorkspace('user1', 'ws1')).resolves.toMatchObject({ id: 'ws1' })
    expect(builders.workspaces.calls).toContainEqual({ method: 'eq', args: ['id', 'ws1'] })
    expect(builders.workspaces.calls).toContainEqual({ method: 'eq', args: ['owner_id', 'user1'] })
  })

  it('forces owner_id to the caller when creating', async () => {
    const { service, builders } = await load({ workspaces: { data: { id: 'new' } } })
    await service.createWorkspace('user1', { name: 'New', color: '#fff', owner_id: 'attacker' })
    expect(builders.workspaces.calls[0]).toEqual({
      method: 'insert',
      args: [{ name: 'New', color: '#fff', owner_id: 'user1' }],
    })
  })

  it('only updates workspaces the caller owns', async () => {
    const { service, builders } = await load({ workspaces: { data: { id: 'ws1' } } })
    await service.updateWorkspace('user1', 'ws1', { id: 'ws1', name: 'Renamed' })
    expect(builders.workspaces.calls).toContainEqual({ method: 'eq', args: ['owner_id', 'user1'] })
  })

  it('only deletes workspaces the caller owns', async () => {
    const { service, builders } = await load({ workspaces: {} })
    await expect(service.deleteWorkspace('user1', 'ws1')).resolves.toBe(true)
    expect(builders.workspaces.calls).toContainEqual({ method: 'eq', args: ['owner_id', 'user1'] })
  })

  it('wraps create / update / delete failures', async () => {
    const err = { message: 'boom' }
    await expect((await load({ workspaces: { error: err } })).service.createWorkspace('u', { name: 'x', color: 'y', owner_id: 'u' }))
      .rejects.toThrow('Failed to create workspace: boom')
    await expect((await load({ workspaces: { error: err } })).service.updateWorkspace('u', 'w', { id: 'w' }))
      .rejects.toThrow('Failed to update workspace: boom')
    await expect((await load({ workspaces: { error: err } })).service.deleteWorkspace('u', 'w'))
      .rejects.toThrow('Failed to delete workspace: boom')
  })
})
