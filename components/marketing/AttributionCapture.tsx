'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { persistAttribution, track } from '@/lib/marketing/attribution'

/** Stores first-touch UTM parameters and records marketing page views. */
export default function AttributionCapture() {
  const pathname = usePathname()

  useEffect(() => {
    persistAttribution(window.location.search, window.localStorage)
  }, [])

  useEffect(() => {
    track('marketing_view', { page: pathname })
  }, [pathname])

  return null
}
