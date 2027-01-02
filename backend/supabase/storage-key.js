// Cookie storage name used by Supabase for each side of the site.
// The admin side keeps the default name. The storefront gets its own name,
// so the customer login and the admin login never overwrite each other.
export function storageKey(side = 'admin') {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  let ref = 'project'
  try {
    ref = new URL(url).hostname.split('.')[0] || 'project'
  } catch {
    // Bad or missing URL: a fixed name still keeps the two sides apart.
  }

  if (side === 'customer') return `sb-${ref}-customer-auth-token`
  return `sb-${ref}-auth-token`
}
