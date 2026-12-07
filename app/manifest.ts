import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/marketing/site'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.name,
    description: SITE.shortDescription,
    start_url: '/timeline',
    display: 'standalone',
    background_color: '#faf7f2',
    theme_color: SITE.themeColor,
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png' },
    ],
  }
}
