// Cookie domain for login cookies, shared by the main site and every store
// subdomain. Example: NEXT_PUBLIC_ROOT_DOMAIN = "ourdomain.com" gives
// ".ourdomain.com", so a login on the main site also works on my-shop.ourdomain.com.
// In development (localhost) it returns undefined, so cookies stay host-only.
export function cookieDomain() {
  const root = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || '')
    .split(':')[0]
    .trim()
    .toLowerCase()

  if (!root || root === 'localhost' || !root.includes('.')) return undefined

  return `.${root}`
}
