import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { cookieDomain } from './cookie-domain'
import { storageKey } from './storage-key'

// Server Supabase client for the storefront (customer login).
// It reads ONLY the customer cookie, so an admin login in the same browser
// is never mixed with the customer session.
export function createCustomerClient() {
  const cookieStore = cookies()
  const domain = cookieDomain()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookieOptions: {
        name: storageKey('customer'),
        ...(domain ? { domain } : {}),
      },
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
