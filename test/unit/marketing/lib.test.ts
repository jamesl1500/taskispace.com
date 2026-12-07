import { describe, it, expect, vi } from 'vitest'
import { isMarketingPath, NOINDEX_PREFIXES } from '@/lib/marketing/routes'
import { parseAttribution, persistAttribution, readAttribution, track } from '@/lib/marketing/attribution'
import {
  buildMetadata,
  breadcrumbJsonLd,
  faqJsonLd,
  organizationJsonLd,
  serializeJsonLd,
  softwareApplicationJsonLd,
} from '@/lib/marketing/seo'
import { FAQS, FEATURES, PERSONAS, getPersona, PRICING } from '@/lib/marketing/content'
import { SITE, absoluteUrl, FOOTER_NAV, PRIMARY_NAV } from '@/lib/marketing/site'
import sitemap from '@/app/sitemap'
import robots from '@/app/robots'

const memoryStorage = () => {
  const data = new Map<string, string>()
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  }
}

describe('isMarketingPath', () => {
  it.each(['/', '/features', '/pricing', '/about', '/start', '/privacy', '/terms', '/for/students', '/pricing/'])(
    'treats %s as marketing',
    (p) => expect(isMarketingPath(p)).toBe(true)
  )
  it.each(['/timeline', '/tasks/new', '/auth/login', '/settings', '/api/stripe/webhook', '/featuresx', '/forbidden'])(
    'treats %s as app',
    (p) => expect(isMarketingPath(p)).toBe(false)
  )
  it('handles empty input', () => {
    expect(isMarketingPath(null)).toBe(false)
    expect(isMarketingPath(undefined)).toBe(false)
  })
  it('never lists a marketing path as noindex', () => {
    for (const prefix of NOINDEX_PREFIXES) expect(isMarketingPath(prefix)).toBe(false)
  })
})

describe('attribution', () => {
  it('parses known utm params and ref only', () => {
    expect(parseAttribution('?utm_source=x&utm_campaign=y&ref=z&foo=bar')).toEqual({
      utm_source: 'x',
      utm_campaign: 'y',
      ref: 'z',
    })
  })
  it('truncates overly long values and ignores blanks', () => {
    const out = parseAttribution(`?utm_source=${'a'.repeat(500)}&utm_medium=%20`)
    expect(out.utm_source).toHaveLength(100)
    expect(out.utm_medium).toBeUndefined()
  })
  it('is first-touch: later visits never overwrite', () => {
    const storage = memoryStorage()
    persistAttribution('?utm_source=first', storage)
    persistAttribution('?utm_source=second', storage)
    expect(readAttribution(storage)).toEqual({ utm_source: 'first' })
  })
  it('stores nothing when there are no params', () => {
    const storage = memoryStorage()
    persistAttribution('', storage)
    expect(readAttribution(storage)).toEqual({})
  })
  it('survives corrupt or throwing storage', () => {
    const bad = { getItem: () => '{nope', setItem: () => { throw new Error('quota') } }
    expect(readAttribution(bad)).toEqual({})
    expect(persistAttribution('?utm_source=a', bad)).toEqual({})
  })
})

describe('track', () => {

  it('forwards to plausible and dataLayer', () => {
    const plausible = vi.fn()
    const dataLayer: unknown[] = []
    track('cta_click', { location: 'hero' }, { plausible, dataLayer })
    expect(plausible).toHaveBeenCalledWith('cta_click', { props: { location: 'hero' } })
    expect(dataLayer).toEqual([{ event: 'cta_click', location: 'hero' }])
  })
  it('is a no-op without analytics and never throws', () => {
    expect(() => track('x', {}, {})).not.toThrow()
    expect(() => track('x', {}, undefined)).not.toThrow()
    expect(() => track('x', {}, { plausible: () => { throw new Error('boom') } })).not.toThrow()
  })
})

describe('seo helpers', () => {
  it('builds canonical, social and robots metadata', () => {
    const m = buildMetadata({ title: 'Pricing', description: 'd', path: '/pricing' })
    expect(m.alternates?.canonical).toBe(absoluteUrl('/pricing'))
    expect(m.robots).toEqual({ index: true, follow: true })
    expect((m.openGraph as { title: string }).title).toBe('Pricing | TaskiSpace')
    expect((m.openGraph as { images: unknown[] }).images).toHaveLength(1)
  })
  it('supports noindex and absolute titles', () => {
    const m = buildMetadata({ title: 'Home', description: 'd', path: '/', noindex: true, absoluteTitle: true })
    expect(m.robots).toEqual({ index: false, follow: false })
    expect(m.title).toEqual({ absolute: 'Home' })
  })
  it('emits valid structured data', () => {
    expect(organizationJsonLd()).toMatchObject({ '@type': 'Organization', founder: { name: 'Foundry Frame' } })
    expect(softwareApplicationJsonLd()).toMatchObject({ '@type': 'SoftwareApplication' })
    const faq = faqJsonLd(FAQS) as { mainEntity: unknown[] }
    expect(faq.mainEntity).toHaveLength(FAQS.length)
    const crumbs = breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'X', path: '/x' }]) as {
      itemListElement: Array<{ position: number; item: string }>
    }
    expect(crumbs.itemListElement.map((c) => c.position)).toEqual([1, 2])
    expect(crumbs.itemListElement[1].item).toBe(absoluteUrl('/x'))
  })
  it('escapes </script> in serialized JSON-LD', () => {
    const out = serializeJsonLd({ name: '</script><script>alert(1)</script>' })
    expect(out).not.toContain('</script>')
    expect(JSON.parse(out).name).toContain('</script>')
  })
})

describe('content + config integrity', () => {
  it('has unique ids and slugs', () => {
    expect(new Set(FEATURES.map((f) => f.id)).size).toBe(FEATURES.length)
    expect(new Set(PERSONAS.map((p) => p.slug)).size).toBe(PERSONAS.length)
  })
  it('resolves personas by slug', () => {
    expect(getPersona('students')?.audience).toBe('Students')
    expect(getPersona('nope')).toBeUndefined()
  })
  it('keeps SEO copy within sensible lengths', () => {
    for (const p of PERSONAS) {
      expect(p.seoTitle.length).toBeLessThanOrEqual(60)
      expect(p.seoDescription.length).toBeGreaterThan(70)
      expect(p.seoDescription.length).toBeLessThanOrEqual(160)
    }
    expect(SITE.description.length).toBeLessThanOrEqual(220)
  })
  it('does not claim a yearly discount that does not exist', () => {
    expect(PRICING.pro.yearly).toBe(PRICING.pro.monthly * 12)
  })
  it('credits Foundry Frame', () => {
    expect(SITE.creator).toEqual({ name: 'Foundry Frame', url: 'https://www.foundryframe.com' })
  })
  it('only links to routes that are marketing pages or auth', () => {
    const links = [...PRIMARY_NAV, ...Object.values(FOOTER_NAV).flat()].map((l) => l.href)
    for (const href of links) expect(isMarketingPath(href) || href.startsWith('/auth/')).toBe(true)
  })
  it('never advertises localhost as the site URL in production builds', () => {
    expect(SITE.url).not.toMatch(/localhost/)
  })
})

describe('sitemap and robots', () => {
  it('lists every public page once, with absolute URLs', () => {
    const urls = sitemap().map((s) => s.url)
    expect(new Set(urls).size).toBe(urls.length)
    expect(urls).toContain(absoluteUrl('/'))
    expect(urls).toContain(absoluteUrl('/pricing'))
    for (const p of PERSONAS) expect(urls).toContain(absoluteUrl(`/for/${p.slug}`))
    for (const u of urls) expect(u.startsWith('https://')).toBe(true)
  })
  it('keeps private routes out of the sitemap', () => {
    const urls = sitemap().map((s) => s.url).join(' ')
    for (const prefix of NOINDEX_PREFIXES) expect(urls).not.toContain(prefix)
  })
  it('disallows private routes and points at the sitemap', () => {
    const r = robots()
    const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules
    expect(rule.disallow).toContain('/api/')
    expect(rule.disallow).toContain('/settings/')
    expect(r.sitemap).toBe(absoluteUrl('/sitemap.xml'))
  })
})
