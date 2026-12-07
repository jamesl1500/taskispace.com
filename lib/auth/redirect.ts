/**
 * Only same-site, absolute-path redirects are allowed after login. Anything else
 * ("//evil.com", "https://evil.com", "/\evil.com") falls back to the default.
 */
export function safeRedirectPath(value: string | null | undefined, fallback = '/timeline'): string {
  if (!value || !value.startsWith('/')) return fallback
  if (value.startsWith('//') || value[1] === String.fromCharCode(92)) return fallback
  if (value.startsWith('/auth') || value.startsWith('/api')) return fallback
  return value
}

/** Login URL that sends the visitor back to where they were once signed in again. */
export function loginUrlFor(path: string, reason?: 'expired'): string {
  const params = new URLSearchParams({ redirectTo: safeRedirectPath(path, '/timeline') })
  if (reason) params.set('reason', reason)
  return `/auth/login?${params.toString()}`
}

/** Prefixes that need a signed-in user. Everything else is public or handles its own auth. */
export const PROTECTED_PREFIXES = [
  '/settings', '/timeline', '/workspaces', '/tasks', '/conversations', '/jarvis',
  '/notifications', '/friends', '/search', '/lists', '/checkout',
] as const

export function isProtectedPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false
  return PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + '/'))
}
