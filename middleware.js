import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { getSubdomain } from './backend/tenancy/get-subdomain'
import { isReservedSlug } from './backend/tenancy/reserved-slugs'
import { cookieDomain } from './backend/supabase/cookie-domain'
import { storageKey } from './backend/supabase/storage-key'

// Sends the user to another page and keeps the refreshed login cookies.
function redirectWithCookies(request, response, pathname) {
  const url = request.nextUrl.clone()
  url.pathname = pathname

  const redirect = NextResponse.redirect(url)
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))

  return redirect
}

export async function middleware(request) {
  const pathname = request.nextUrl.pathname

  // Safepay webhook: never rewrite or redirect it, on any host
  // (main domain or store subdomain). The route checks the signature itself.
  if (pathname.startsWith('/api/safepay/webhook/')) {
    return NextResponse.next()
  }

  // Cron route: called by the server itself with a secret header.
  // Never redirect or rewrite it on any host.
  if (pathname.startsWith('/api/cron/')) {
    return NextResponse.next()
  }

  let response = NextResponse.next({ request })
  const domain = cookieDomain()

  // Storefront pages use the customer cookie; main-site pages use the admin
  // cookie. Each side refreshes (and reads) only its own session, so the two
  // logins never overwrite each other in the same browser.
  const host = request.headers.get('host') || ''
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || ''
  const subdomain = getSubdomain(host, rootDomain)
  const isStorePage = pathname === '/store' || pathname.startsWith('/store/')
  const isStoreHost = Boolean(subdomain && !isReservedSlug(subdomain))
  const side = isStorePage || isStoreHost ? 'customer' : 'admin'

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      // Same domain on main site and store subdomains in production.
      // In development the domain stays empty (host-only).
      cookieOptions: {
        name: storageKey(side),
        ...(domain ? { domain } : {}),
      },
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refresh the session so pages always see a valid logged-in user.
  // If Supabase is slow or down, the page still loads: the guards on the
  // server then check the session again where it matters.
  let user = null
  let authChecked = true

  try {
    const { data } = await supabase.auth.getUser()
    user = data.user
  } catch {
    authChecked = false
  }

  // Store subdomain: my-shop.localhost:3000 -> /store/my-shop
  // The address in the browser does not change (rewrite, not redirect).
  if (subdomain && !isReservedSlug(subdomain) && pathname === '/') {
    const url = request.nextUrl.clone()
    url.pathname = `/store/${subdomain}`

    const rewrite = NextResponse.rewrite(url)

    // Keep the refreshed login cookies on the rewritten response.
    response.cookies.getAll().forEach((cookie) => rewrite.cookies.set(cookie))

    return rewrite
  }

  // Main-site guard. Store pages (/store/...) have their own customer login.
  if (authChecked && !isStorePage && !isStoreHost) {
    const isProtected =
      pathname === '/dashboard' ||
      pathname.startsWith('/dashboard/') ||
      pathname === '/create-store'

    const isAuthPage =
      pathname === '/login' ||
      pathname === '/signup' ||
      pathname === '/verify-otp' ||
      pathname === '/forgot-password'

    // Logged-out users cannot open the admin pages.
    if (!user && isProtected) {
      return redirectWithCookies(request, response, '/login')
    }

    // Logged-in users do not need the login, signup or code pages.
    // The home page shows the dashboard or the create-store button.
    if (user && isAuthPage) {
      return redirectWithCookies(request, response, '/')
    }
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
