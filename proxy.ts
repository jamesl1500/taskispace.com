import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { isMarketingPath } from '@/lib/marketing/routes'
import { isProtectedPath, loginUrlFor, safeRedirectPath } from '@/lib/auth/redirect'

export async function proxy(request: NextRequest) {
  // Public marketing pages need no session refresh or onboarding checks.
  if (isMarketingPath(request.nextUrl.pathname)) {
    return NextResponse.next()
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  // This will refresh session if expired - required for Server Components
  // https://supabase.com/docs/guides/auth/server-side/nextjs
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Protect auth routes - redirect to login if not authenticated
  const isProtectedRoute = isProtectedPath(request.nextUrl.pathname)

  if (isProtectedRoute && !user) {
    // Expired or missing session: send them to log in and bring them back afterwards.
    const reason = request.cookies.getAll().some((c) => c.name.startsWith('sb-')) ? 'expired' : undefined
    return NextResponse.redirect(new URL(loginUrlFor(request.nextUrl.pathname + request.nextUrl.search, reason), request.url))
  }

  // Check email verification for protected routes
  if (isProtectedRoute && user && !user.email_confirmed_at) {
    const redirectUrl = new URL('/auth/verify-required', request.url)
    return NextResponse.redirect(redirectUrl)
  }

  // Check onboarding status for authenticated and verified users
  if (user && user.email_confirmed_at) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('onboarding_completed, onboarding_stage')
      .eq('id', user.id)
      .single()

    const isOnOnboardingPage = request.nextUrl.pathname.startsWith('/onboarding')
    const isAuthPage = request.nextUrl.pathname.startsWith('/auth')

    // Redirect to onboarding if not completed
    if (!profile?.onboarding_completed && !isOnOnboardingPage && !isAuthPage) {
      const stage = profile?.onboarding_stage || 1
      return NextResponse.redirect(new URL(`/onboarding/stage_${stage}`, request.url))
    }

    // Redirect away from onboarding if already completed
    if (profile?.onboarding_completed && isOnOnboardingPage) {
      return NextResponse.redirect(new URL('/timeline', request.url))
    }
  }

  // Redirect authenticated users away from auth pages (except verify-email)
  const authRoutes = ['/auth/login', '/auth/signup', '/auth/forgot-password']
  const isAuthRoute = authRoutes.some(route => 
    request.nextUrl.pathname.startsWith(route)
  )

  if (isAuthRoute && user && user.email_confirmed_at) {
    const redirectTo = safeRedirectPath(request.nextUrl.searchParams.get('redirectTo'))
    return NextResponse.redirect(new URL(redirectTo, request.url))
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - api routes (they handle auth separately)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|webmanifest)$|api/|sitemap.xml|robots.txt|manifest.webmanifest|opengraph-image|twitter-image|apple-icon|icon).*)',
  ],
}