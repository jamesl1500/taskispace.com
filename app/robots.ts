import type { MetadataRoute } from 'next'
import { NOINDEX_PREFIXES } from '@/lib/marketing/routes'
import { SITE, absoluteUrl } from '@/lib/marketing/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: NOINDEX_PREFIXES.map((p) => `${p}/`).concat(['/api/']) }],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: SITE.url,
  }
}
