/** @type {import('next').NextConfig} */

// Basic security headers for every route.
// CSP allows our own site, Supabase Storage images and Supabase API calls.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
let supabaseOrigin = ''
try {
  if (supabaseUrl) supabaseOrigin = new URL(supabaseUrl).origin
} catch {
  supabaseOrigin = ''
}
const supabaseWs = supabaseOrigin ? supabaseOrigin.replace(/^http/i, 'ws') : ''

const isDev = process.env.NODE_ENV === 'development'

const scriptSrc = isDev
  ? "'self' 'unsafe-inline' 'unsafe-eval'"
  : "'self' 'unsafe-inline'"

const imgSrc = ["'self'", 'data:', 'blob:', supabaseOrigin]
  .filter(Boolean)
  .join(' ')

const connectSrc = ["'self'", supabaseOrigin, supabaseWs]
  .filter(Boolean)
  .concat(isDev ? ['ws://localhost:*', 'ws://127.0.0.1:*'] : [])
  .join(' ')

const csp = [
  "default-src 'self'",
  `script-src ${scriptSrc}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src ${imgSrc}`,
  "font-src 'self' data:",
  `connect-src ${connectSrc}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ')

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Content-Security-Policy', value: csp },
]

const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ]
  },
}

export default nextConfig
