/**
 * Routes that render the public marketing site (own header/footer, no app shell,
 * no auth round-trip in middleware).
 */
const EXACT = new Set(['/', '/features', '/pricing', '/about', '/start', '/privacy', '/terms'])
const PREFIXES = ['/for/']

export function isMarketingPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return EXACT.has(path) || PREFIXES.some((prefix) => path.startsWith(prefix))
}

/** Paths that must stay out of search indexes (private app + auth surfaces). */
export const NOINDEX_PREFIXES = [
  '/auth',
  '/onboarding',
  '/settings',
  '/timeline',
  '/workspaces',
  '/tasks',
  '/lists',
  '/conversations',
  '/jarvis',
  '/notifications',
  '/friends',
  '/search',
  '/profiles',
  '/accept-invitation',
  '/checkout',
  '/api',
] as const
