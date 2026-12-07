/**
 * Single source of truth for brand + site-wide marketing configuration.
 */

const DEFAULT_URL = 'https://www.kanbanflo.com'

function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim()
  if (!raw || /localhost|127\.0\.0\.1/.test(raw)) {
    // Never advertise localhost in canonical URLs / sitemaps in production builds.
    return process.env.NODE_ENV === 'development' ? (raw || 'http://localhost:3000') : DEFAULT_URL
  }
  return raw.replace(/\/+$/, '')
}

export const SITE = {
  name: 'Kanbanflo',
  legalName: 'Kanbanflo',
  url: resolveSiteUrl(),
  tagline: 'The Kanban board that nudges you to done.',
  description:
    'Kanbanflo is a Kanban board built for accountability: drag cards across lists, share boards with friends or your team, get friendly nudges, and let Jarvis, an AI planner, turn goals into cards.',
  shortDescription: 'A Kanban board with friendly nudges and an AI planner.',
  keywords: [
    'kanban board',
    'kanban app',
    'online kanban board',
    'free kanban board',
    'kanban task manager',
    'team task board',
    'accountability app',
    'AI task planner',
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
