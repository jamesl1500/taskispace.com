/**
 * Lightweight, vendor-free marketing attribution + event tracking.
 */
export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const
export type UtmKey = (typeof UTM_KEYS)[number]
export type Attribution = Partial<Record<UtmKey | 'ref', string>>

const STORAGE_KEY = 'taskispace:attribution'
const MAX_LEN = 100

export function parseAttribution(search: string): Attribution {
  const params = new URLSearchParams(search)
  const out: Attribution = {}
  for (const key of [...UTM_KEYS, 'ref'] as const) {
    const value = params.get(key)?.trim()
    if (value) out[key] = value.slice(0, MAX_LEN)
  }
  return out
}

/** First-touch: never overwrite attribution once stored. */
export function persistAttribution(search: string, storage: Pick<Storage, 'getItem' | 'setItem'>): Attribution {
  try {
    const existing = storage.getItem(STORAGE_KEY)
    if (existing) return JSON.parse(existing) as Attribution
    const parsed = parseAttribution(search)
    if (Object.keys(parsed).length > 0) storage.setItem(STORAGE_KEY, JSON.stringify(parsed))
    return parsed
  } catch {
    return {}
  }
}

export function readAttribution(storage: Pick<Storage, 'getItem'>): Attribution {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Attribution) : {}
  } catch {
    return {}
  }
}

type Props = Record<string, string | number | boolean | undefined>

interface AnalyticsWindow {
  plausible?: (event: string, options?: { props?: Props }) => void
  dataLayer?: unknown[]
}

/** Sends an event to whichever analytics tool is present (Plausible and/or GTM dataLayer). */
export function track(event: string, props: Props = {}, win: AnalyticsWindow | undefined = typeof window === 'undefined' ? undefined : (window as AnalyticsWindow)) {
  if (!win) return
  try {
    win.plausible?.(event, { props })
    win.dataLayer?.push({ event, ...props })
  } catch {
    // analytics must never break the page
  }
}
