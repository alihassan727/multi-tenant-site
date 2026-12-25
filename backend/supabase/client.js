'use client'

import { createBrowserClient } from '@supabase/ssr'
import { cookieDomain } from './cookie-domain'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

let browserClient = null

// One Supabase client for the browser. A single client keeps the login
// session in cookies, so every page sees the same logged-in user.
export function createClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Supabase env variables are missing. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local'
    )
  }

  if (!browserClient) {
    // Share the login cookie between the main site and store subdomains
    // in production. In development the domain stays empty (host-only).
    const domain = cookieDomain()

    browserClient = createBrowserClient(
      supabaseUrl,
      supabaseAnonKey,
      domain ? { cookieOptions: { domain } } : undefined
    )
  }

  return browserClient
}
