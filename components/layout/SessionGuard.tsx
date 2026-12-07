'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuthWithProfile } from '@/hooks/useAuth'
import { loginUrlFor } from '@/lib/auth/redirect'

const RECHECK_MS = 5 * 60 * 1000

/**
 * Sends the visitor to the login page as soon as their session is gone, instead of
 * leaving them on a signed-in page full of failed requests. Covers: signing out in
 * another tab, a session that expires while the tab sits open, and API calls that
 * come back 401. The proxy handles the same case for fresh page loads.
 */
export default function SessionGuard() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, loading } = useAuthWithProfile()
  const redirecting = useRef(false)
  const wasSignedIn = useRef(false)

  const leave = (reason?: 'expired') => {
    if (redirecting.current) return
    redirecting.current = true
    router.replace(loginUrlFor(window.location.pathname + window.location.search, reason))
  }

  // Signed in, then not: signed out elsewhere, or the refresh token expired.
  useEffect(() => {
    if (loading) return
    if (user) {
      wasSignedIn.current = true
      redirecting.current = false
    } else {
      leave(wasSignedIn.current ? 'expired' : undefined)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loading, pathname])

  useEffect(() => {
    const supabase = createClient()

    const verify = async () => {
      const { data, error } = await supabase.auth.getUser()
      if (error || !data.user) {
        await supabase.auth.signOut({ scope: 'local' }).catch(() => {})
        leave('expired')
      }
    }

    const onVisible = () => {
      if (document.visibilityState === 'visible') void verify()
    }
    document.addEventListener('visibilitychange', onVisible)
    const timer = window.setInterval(() => void verify(), RECHECK_MS)

    // A 401 from our own API means the session is gone; confirm, then leave.
    const originalFetch = window.fetch
    window.fetch = async (...args) => {
      const response = await originalFetch(...args)
      if (response.status === 401) {
        const input = args[0]
        const url = typeof input === 'string' ? input : input instanceof URL ? input.pathname : input.url
        if (url.startsWith('/api/') || url.includes(window.location.origin + '/api/')) void verify()
      }
      return response
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.clearInterval(timer)
      window.fetch = originalFetch
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}
