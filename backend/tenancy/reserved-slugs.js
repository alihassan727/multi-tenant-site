// Slugs that can never be a store subdomain, because the app uses them.
export const RESERVED_SLUGS = [
  'www',
  'admin',
  'api',
  'app',
  'mail',
  'dashboard',
  'store',
  'stores',
  'login',
  'signup',
  'verify-otp',
  'create-store',
]

export function isReservedSlug(slug) {
  return RESERVED_SLUGS.includes(slug)
}
