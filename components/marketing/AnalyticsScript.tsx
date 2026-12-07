import Script from 'next/script'

/**
 * Privacy-friendly analytics (Plausible). Renders nothing unless
 * NEXT_PUBLIC_PLAUSIBLE_DOMAIN is set, so local/dev stays clean.
 */
export default function AnalyticsScript() {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim()
  if (!domain) return null
  return (
    <Script
      defer
      data-domain={domain}
      src="https://plausible.io/js/script.tagged-events.js"
      strategy="afterInteractive"
    />
  )
}
