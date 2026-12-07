import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SiteFooter from '@/components/marketing/SiteFooter'
import SiteHeader from '@/components/marketing/SiteHeader'
import Faq from '@/components/marketing/Faq'
import JsonLd from '@/components/marketing/JsonLd'
import TrackedLink from '@/components/marketing/TrackedLink'
import PricingTable from '@/components/marketing/PricingTable'
import { Logo } from '@/components/brand/Logo'
import { FAQS } from '@/lib/marketing/content'

const hoisted = vi.hoisted(() => ({
  auth: { user: null as null | { id: string }, loading: false },
  push: vi.fn(),
  track: vi.fn(),
  stripeConfigured: false,
}))

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: hoisted.push }),
}))
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => hoisted.auth }))
vi.mock('@/lib/marketing/attribution', () => ({
  track: hoisted.track,
  persistAttribution: vi.fn(),
}))
// The publishable key differs between local and CI, so pin it per test.
vi.mock('@/lib/stripe/client', () => ({
  get isStripeConfigured() {
    return hoisted.stripeConfigured
  },
}))
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))

beforeEach(() => {
  vi.clearAllMocks()
  hoisted.auth = { user: null, loading: false }
  hoisted.stripeConfigured = false
})

describe('SiteFooter', () => {
  it('credits Foundry Frame and links to foundryframe.com', () => {
    render(<SiteFooter />)
    const link = screen.getByRole('link', { name: 'Foundry Frame' })
    expect(link).toHaveAttribute('href', 'https://www.foundryframe.com')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
    expect(link.parentElement).toHaveTextContent('Created by Foundry Frame')
  })

  it('has legal and product links', () => {
    render(<SiteFooter />)
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy')
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms')
    expect(screen.getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing')
  })
})

describe('SiteHeader', () => {
  it('offers signup and login to visitors', () => {
    render(<SiteHeader />)
    expect(screen.getByRole('link', { name: 'Start free' })).toHaveAttribute('href', '/start')
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/auth/login')
  })

  it('offers the app to signed-in users', () => {
    hoisted.auth = { user: { id: 'u1' }, loading: false }
    render(<SiteHeader />)
    expect(screen.getByRole('link', { name: 'Open Kanbanflo' })).toHaveAttribute('href', '/timeline')
    expect(screen.queryByRole('link', { name: 'Start free' })).not.toBeInTheDocument()
  })

  it('does not flash the signed-in CTA while auth is loading', () => {
    hoisted.auth = { user: { id: 'u1' }, loading: true }
    render(<SiteHeader />)
    expect(screen.getByRole('link', { name: 'Start free' })).toBeInTheDocument()
  })

  it('toggles the mobile menu and closes on Escape', async () => {
    const user = userEvent.setup()
    render(<SiteHeader />)
    const toggle = screen.getByRole('button', { name: 'Open menu' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(screen.getByRole('navigation', { name: 'Mobile' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('navigation', { name: 'Mobile' })).not.toBeInTheDocument()
  })
})

describe('Faq', () => {
  it('renders every question with its answer', () => {
    render(<Faq items={FAQS} />)
    for (const item of FAQS) {
      expect(screen.getByText(item.q)).toBeInTheDocument()
      expect(screen.getByText(item.a)).toBeInTheDocument()
    }
  })
})

describe('JsonLd', () => {
  it('renders an application/ld+json script that cannot break out', () => {
    const { container } = render(<JsonLd data={{ '@type': 'Thing', name: '</script>' }} />)
    const script = container.querySelector('script[type="application/ld+json"]')!
    expect(script.innerHTML).not.toContain('</script>')
    expect(JSON.parse(script.innerHTML)['@type']).toBe('Thing')
  })
})

describe('TrackedLink', () => {
  it('reports clicks with location and href', async () => {
    const user = userEvent.setup()
    render(<TrackedLink href="/start" location="hero">Go</TrackedLink>)
    await user.click(screen.getByRole('link', { name: 'Go' }))
    expect(hoisted.track).toHaveBeenCalledWith('cta_click', { location: 'hero', href: '/start' })
  })
})

describe('Logo', () => {
  it('links home with an accessible name', () => {
    render(<Logo />)
    expect(screen.getByRole('link', { name: 'Kanbanflo home' })).toHaveAttribute('href', '/')
  })
  it('can render without a link', () => {
    render(<Logo href={null} />)
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})

describe('PricingTable', () => {
  it('opens the on-site checkout with the chosen period when Stripe is configured', async () => {
    hoisted.stripeConfigured = true
    global.fetch = vi.fn() as never
    const user = userEvent.setup()
    render(<PricingTable />)
    await user.click(screen.getByRole('button', { name: 'yearly' }))
    await user.click(screen.getByRole('button', { name: 'Upgrade to Pro' }))
    expect(hoisted.push).toHaveBeenCalledWith('/checkout?period=yearly')
    expect(global.fetch).not.toHaveBeenCalled()
  })

  it('switches between monthly and yearly pricing', async () => {
    const user = userEvent.setup()
    render(<PricingTable />)
    const pro = screen.getByRole('region', { name: 'Pro' })
    expect(within(pro).getByText(/\$5/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'yearly' }))
    expect(within(pro).getByText(/\$60/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'yearly' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('sends signed-out visitors to signup when upgrading', async () => {
    global.fetch = vi.fn().mockResolvedValue({ status: 401, ok: false, json: async () => ({}) }) as never
    const user = userEvent.setup()
    render(<PricingTable />)
    await user.click(screen.getByRole('button', { name: 'Upgrade to Pro' }))
    expect(hoisted.push).toHaveBeenCalledWith('/auth/signup?plan=pro')
  })

  it('posts the selected billing period to checkout', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ status: 200, ok: true, json: async () => ({}) })
    global.fetch = fetchMock as never
    const user = userEvent.setup()
    render(<PricingTable />)
    await user.click(screen.getByRole('button', { name: 'yearly' }))
    await user.click(screen.getByRole('button', { name: 'Upgrade to Pro' }))
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ planId: 'pro', billingPeriod: 'yearly' })
  })
})
