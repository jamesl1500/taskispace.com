import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { NotificationBell } from '@/components/notifications/NotificationBell'

const state = vi.hoisted(() => ({ unread: 5, unsubscribe: undefined as unknown as ReturnType<typeof import('vitest')['vi']['fn']> }))

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: { id: 'user1', email: 'test@test.com' } }),
}))

vi.mock('@/hooks/useNotifications', () => ({
  useNotificationStats: () => ({ data: { unread_count: state.unread, total_count: 200, by_type: {} } }),
  useMarkAllNotificationsRead: () => ({ mutate: vi.fn() }),
}))

vi.mock('@/lib/services/notification-service', () => ({
  NotificationService: {
    subscribeToNotifications: vi.fn(() => ({ unsubscribe: state.unsubscribe })),
  },
}))

describe('NotificationBell', () => {
  beforeEach(() => {
    state.unread = 5
    state.unsubscribe = vi.fn()
  })

  it('renders a single trigger button', () => {
    render(<NotificationBell />)
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('shows the unread count', () => {
    render(<NotificationBell />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('caps the badge at 99+', () => {
    state.unread = 150
    render(<NotificationBell />)
    expect(screen.getByText('99+')).toBeInTheDocument()
  })

  it('hides the badge when there is nothing unread', () => {
    state.unread = 0
    render(<NotificationBell />)
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })

  it('merges a custom className without leaking "undefined"', () => {
    const { rerender } = render(<NotificationBell />)
    expect(screen.getByRole('button').className).not.toContain('undefined')
    rerender(<NotificationBell className="custom-class" />)
    expect(screen.getByRole('button')).toHaveClass('relative', 'custom-class')
  })

  it('unsubscribes from realtime updates on unmount', () => {
    const { unmount } = render(<NotificationBell />)
    unmount()
    expect(state.unsubscribe).toHaveBeenCalled()
  })
})
