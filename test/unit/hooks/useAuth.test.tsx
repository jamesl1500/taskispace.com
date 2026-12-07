import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { AuthProvider, useAuthContext } from '@/components/providers/AuthProvider'
import { useAuth, useAuthWithProfile } from '@/hooks/useAuth'

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  signOut: vi.fn(),
  unsubscribe: vi.fn(),
  authCallback: null as null | ((event: string, session: unknown) => Promise<void>),
}))

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      getSession: mocks.getSession,
      signOut: mocks.signOut,
      onAuthStateChange: (cb: (event: string, session: unknown) => Promise<void>) => {
        mocks.authCallback = cb
        return { data: { subscription: { unsubscribe: mocks.unsubscribe } } }
      },
    },
  }),
}))

const user = { id: 'user1', email: 'test@example.com' }
const profile = { id: 'user1', user_name: 'testuser', display_name: 'Test User', avatar_url: null }

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <AuthProvider>{children}</AuthProvider>
)

function mockFetchProfile(status = 200, body: unknown = profile) {
  global.fetch = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }) as unknown as typeof fetch
}

describe('hooks/useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.authCallback = null
    mocks.signOut.mockResolvedValue({ error: null })
    mocks.getSession.mockResolvedValue({ data: { session: { user } } })
    mockFetchProfile()
  })

  it('throws when used outside of AuthProvider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useAuthContext())).toThrow(/within AuthProvider/)
    spy.mockRestore()
  })

  it('starts loading and then exposes the signed-in user', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.user).toMatchObject({ id: 'user1' })
  })

  it('exposes no user when there is no session', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: null } })
    const { result } = renderHook(() => useAuth(), { wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.user).toBeNull()
  })

  it('signOut delegates to supabase', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))
    await act(async () => {
      await result.current.signOut()
    })
    expect(mocks.signOut).toHaveBeenCalledTimes(1)
  })

  it('clears the user when a SIGNED_OUT event arrives', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await waitFor(() => expect(result.current.user).not.toBeNull())
    await act(async () => {
      await mocks.authCallback?.('SIGNED_OUT', null)
    })
    expect(result.current.user).toBeNull()
  })

  it('unsubscribes from auth changes on unmount', async () => {
    const { unmount, result } = renderHook(() => useAuth(), { wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))
    unmount()
    expect(mocks.unsubscribe).toHaveBeenCalled()
  })

  describe('useAuthWithProfile', () => {
    it('returns the user together with their profile', async () => {
      const { result } = renderHook(() => useAuthWithProfile(), { wrapper })
      await waitFor(() => expect(result.current.userWithProfile).not.toBeNull())
      expect(result.current.profile).toMatchObject({ display_name: 'Test User' })
      expect(result.current.userWithProfile?.user.id).toBe('user1')
    })

    it('creates a profile when none exists yet (404)', async () => {
      global.fetch = vi
        .fn()
        .mockResolvedValueOnce({ ok: false, status: 404, json: async () => ({}) })
        .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ profile }) }) as unknown as typeof fetch
      const { result } = renderHook(() => useAuthWithProfile(), { wrapper })
      await waitFor(() => expect(result.current.profile).not.toBeNull())
      expect(global.fetch).toHaveBeenCalledTimes(2)
    })

    it('surfaces an error when the profile cannot be loaded', async () => {
      mockFetchProfile(500, { error: 'boom' })
      const { result } = renderHook(() => useAuthWithProfile(), { wrapper })
      await waitFor(() => expect(result.current.loading).toBe(false))
      expect(result.current.error).toBe('boom')
      expect(result.current.userWithProfile).toBeNull()
    })
  })
})
