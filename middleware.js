import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { getSubdomain } from './backend/tenancy/get-subdomain'
import { isReservedSlug } from './backend/tenancy/reserved-slugs'

export async function middleware(request) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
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
  await supabase.auth.getUser()

  // Store subdomain: my-shop.localhost:3000 -> /store/my-shop
  // The address in the browser does not change (rewrite, not redirect).
  const host = request.headers.get('host') || ''
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || ''
  const subdomain = getSubdomain(host, rootDomain)

  if (subdomain && !isReservedSlug(subdomain) && request.nextUrl.pathname === '/') {
    const url = request.nextUrl.clone()
    url.pathname = `/store/${subdomain}`

    const rewrite = NextResponse.rewrite(url)

    // Keep the refreshed login cookies on the rewritten response.
    response.cookies.getAll().forEach((cookie) => rewrite.cookies.set(cookie))

    return rewrite
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
