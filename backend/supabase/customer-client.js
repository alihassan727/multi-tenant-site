'use client'

import { createBrowserClient } from '@supabase/ssr'
import { cookieDomain } from './cookie-domain'
import { storageKey } from './storage-key'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

let customerClient = null

// Browser Supabase client for the storefront (customer login).
// It uses its own cookie name, so the admin login in the same browser
// stays separate and is not changed by customer login or logout.
export function createCustomerClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Supabase env variables are missing. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local'
    )
  }

  if (!customerClient) {
    const domain = cookieDomain()

    customerClient = createBrowserClient(supabaseUrl, supabaseAnonKey, {
      // Its own client, never the shared singleton.
      isSingleton: false,
      cookieOptions: {
        name: storageKey('customer'),
        ...(domain ? { domain } : {}),
      },
    })
  }

  return customerClient
}
