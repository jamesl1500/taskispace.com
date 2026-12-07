import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { NotificationType } from '@/types/notifications'
import { createSupabaseMock } from '../../helpers/supabase-mock'
import { NotificationService } from '@/lib/services/notification-service'

const state = vi.hoisted(() => ({ mock: null as null | { from: (t: string) => unknown } }))

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({ from: (t: string) => state.mock?.from(t) }),
}))

const notifications = [
  { id: '1', type: 'task_assigned', read: false, triggered_by: 'user2' },
  { id: '2', type: 'task_comment', read: true, triggered_by: null },
  { id: '3', type: 'task_comment', read: false, triggered_by: 'user3' },
]

async function loadService(tables: Parameters<typeof createSupabaseMock>[0]) {
  const mock = createSupabaseMock(tables)
  state.mock = mock
  return { NotificationService, ...mock }
}

const methods = (b: { calls: Array<{ method: string }> }) => b.calls.map((c) => c.method)

describe('NotificationService', () => {
  beforeEach(() => vi.clearAllMocks())

  it('lists notifications newest first and attaches the triggering profile', async () => {
    const { NotificationService, builders } = await loadService({
      notifications: { data: notifications },
      profiles: { data: { user_name: 'sam', display_name: 'Sam', avatar_url: null } },
    })
    const result = await NotificationService.getNotifications()

    expect(result).toHaveLength(3)
    expect(result[0].triggered_by_profile).toMatchObject({ user_name: 'sam' })
    expect(result[1].triggered_by_profile).toBeNull()
    expect(builders.notifications.calls[1]).toEqual({
      method: 'order',
      args: ['created_at', { ascending: false }],
    })
  })

  it('applies each filter to the query', async () => {
    const { NotificationService, builders } = await loadService({ notifications: { data: [] } })
    await NotificationService.getNotifications({
      type: ['task_assigned'],
      read: false,
      workspace_id: 'w1',
      limit: 10,
      offset: 20,
    })
    const calls = builders.notifications.calls
    expect(calls).toContainEqual({ method: 'in', args: ['type', ['task_assigned']] })
    expect(calls).toContainEqual({ method: 'eq', args: ['read', false] })
    expect(calls).toContainEqual({ method: 'eq', args: ['workspace_id', 'w1'] })
    expect(calls).toContainEqual({ method: 'limit', args: [10] })
    expect(calls).toContainEqual({ method: 'range', args: [20, 29] })
  })

  it('throws when the query fails', async () => {
    const { NotificationService } = await loadService({
      notifications: { error: new Error('db down') },
    })
    await expect(NotificationService.getNotifications()).rejects.toThrow('db down')
  })

  it('computes stats by type and unread count', async () => {
    const { NotificationService } = await loadService({ notifications: { data: notifications } })
    const stats = await NotificationService.getNotificationStats()
    expect(stats.total_count).toBe(3)
    expect(stats.unread_count).toBe(2)
    expect(stats.by_type).toEqual({ task_assigned: 1, task_comment: 2 })
  })

  it('marks a notification read / unread', async () => {
    const { NotificationService, builders } = await loadService({ notifications: {} })
    await NotificationService.markAsRead('n1')
    await NotificationService.markAsUnread('n1')
    const calls = builders.notifications.calls
    expect(calls).toContainEqual({ method: 'update', args: [{ read: true }] })
    expect(calls).toContainEqual({ method: 'update', args: [{ read: false }] })
    expect(calls.filter((c) => c.method === 'eq' && c.args[1] === 'n1')).toHaveLength(2)
  })

  it('marks all unread notifications as read', async () => {
    const { NotificationService, builders } = await loadService({ notifications: {} })
    await NotificationService.markAllAsRead()
    expect(methods(builders.notifications)).toEqual(['update', 'eq'])
    expect(builders.notifications.calls[1].args).toEqual(['read', false])
  })

  it('deletes a notification by id', async () => {
    const { NotificationService, builders } = await loadService({ notifications: {} })
    await NotificationService.deleteNotification('n9')
    expect(methods(builders.notifications)).toContain('delete')
    expect(builders.notifications.calls).toContainEqual({ method: 'eq', args: ['id', 'n9'] })
  })

  it('propagates errors from write operations', async () => {
    const { NotificationService } = await loadService({ notifications: { error: new Error('nope') } })
    await expect(NotificationService.markAsRead('n1')).rejects.toThrow('nope')
  })

  it('creates a notification and returns the row', async () => {
    const { NotificationService } = await loadService({
      notifications: { data: { id: 'new', type: 'task_assigned' } },
    })
    const result = await NotificationService.createNotification({
      user_id: 'u1',
      type: 'task_assigned' as NotificationType,
      title: 'T',
      message: 'M',
    })
    expect(result).toHaveProperty('id', 'new')
  })
})
