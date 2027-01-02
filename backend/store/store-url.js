// Public store URL on the store subdomain. The protocol comes from the
// configured root domain, never from request.url (the server sees HTTP
// behind Cloudflare). Localhost and development use http, the rest https.
// The port of the root domain value is kept, for example localhost:3000.
export function storeUrl(slug, path = '') {
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || ''
  const useHttp =
    rootDomain.startsWith('localhost') ||
    process.env.NODE_ENV === 'development'
  const protocol = useHttp ? 'http' : 'https'
  return `${protocol}://${slug}.${rootDomain}${path}`
}
