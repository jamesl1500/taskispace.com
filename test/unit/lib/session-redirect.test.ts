import { describe, it, expect } from 'vitest'
import { safeRedirectPath, loginUrlFor, isProtectedPath } from '@/lib/auth/redirect'

describe('safeRedirectPath', () => {
  it('keeps same-site paths', () => {
    expect(safeRedirectPath('/workspaces/abc?tab=board')).toBe('/workspaces/abc?tab=board')
  })
  it('rejects external and protocol-relative URLs', () => {
    expect(safeRedirectPath('https://evil.com')).toBe('/timeline')
    expect(safeRedirectPath('//evil.com')).toBe('/timeline')
    expect(safeRedirectPath('/' + String.fromCharCode(92) + 'evil.com')).toBe('/timeline')
  })
  it('rejects auth loops and api paths, and empty values', () => {
    expect(safeRedirectPath('/auth/login')).toBe('/timeline')
    expect(safeRedirectPath('/api/tasks')).toBe('/timeline')
    expect(safeRedirectPath(null)).toBe('/timeline')
  })
})

describe('loginUrlFor', () => {
  it('encodes where to return and why', () => {
    expect(loginUrlFor('/tasks?x=1', 'expired')).toBe('/auth/login?redirectTo=%2Ftasks%3Fx%3D1&reason=expired')
  })
})

describe('isProtectedPath', () => {
  it('covers the signed-in app and not the marketing site', () => {
    for (const p of ['/tasks', '/workspaces/1', '/friends', '/notifications', '/search']) expect(isProtectedPath(p)).toBe(true)
    for (const p of ['/', '/pricing', '/auth/login', '/taskspace']) expect(isProtectedPath(p)).toBe(false)
  })
})
