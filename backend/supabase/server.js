import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { cookieDomain } from './cookie-domain'

// Supabase client for server components, server actions and route handlers.
// It reads the session cookies that the browser client sets.
export function createClient() {
  const cookieStore = cookies()
  const domain = cookieDomain()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      // Same cookie domain as the browser client (production only).
      ...(domain ? { cookieOptions: { domain } } : {}),
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Server components cannot set cookies. The middleware does it.
          }
        },
      },
    }
  )
}
