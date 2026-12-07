/**
 * Single source of truth for brand + site-wide marketing configuration.
 */

const DEFAULT_URL = 'https://taskispace.com'

function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim()
  if (!raw || /localhost|127\.0\.0\.1/.test(raw)) {
    // Never advertise localhost in canonical URLs / sitemaps in production builds.
    return process.env.NODE_ENV === 'development' ? (raw || 'http://localhost:3000') : DEFAULT_URL
  }
  return raw.replace(/\/+$/, '')
}

export const SITE = {
  name: 'TaskiSpace',
  legalName: 'TaskiSpace',
  url: resolveSiteUrl(),
  tagline: 'Get things done with people who’ll nudge you.',
  description:
    'TaskiSpace is the social task manager built for accountability: shared lists, friendly nudges, a timeline of wins, and Jarvis, an AI planner that turns “I should…” into a plan.',
  shortDescription: 'The social task manager with an AI planner and friendly nudges.',
  keywords: [
    'task manager',
    'social task manager',
    'accountability app',
    'to-do list app',
    'shared task lists',
    'AI task planner',
    'team task management',
    'productivity app',
  ],
  creator: {
    name: 'Foundry Frame',
    url: 'https://www.foundryframe.com',
  },
  // Set NEXT_PUBLIC_CONTACT_EMAIL to show a public contact address.
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || null,
  twitter: process.env.NEXT_PUBLIC_TWITTER_HANDLE?.trim() || null,
  themeColor: '#101828',
} as const

export interface NavLink {
  label: string
  href: string
}

export const PRIMARY_NAV: readonly NavLink[] = [
  { label: 'Features', href: '/features' },
  { label: 'Use cases', href: '/for/students' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'About', href: '/about' },
]

export const FOOTER_NAV: Record<string, readonly NavLink[]> = {
  Product: [
    { label: 'Features', href: '/features' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Get started free', href: '/start' },
    { label: 'Log in', href: '/auth/login' },
  ],
  'Who it’s for': [
    { label: 'Students', href: '/for/students' },
    { label: 'Freelancers', href: '/for/freelancers' },
    { label: 'Small teams', href: '/for/teams' },
    { label: 'Accountability partners', href: '/for/accountability-partners' },
  ],
  Company: [
    { label: 'About', href: '/about' },
    { label: 'Privacy', href: '/privacy' },
    { label: 'Terms', href: '/terms' },
  ],
}

export function absoluteUrl(path = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`
  return `${SITE.url}${clean === '/' ? '' : clean}`
}
