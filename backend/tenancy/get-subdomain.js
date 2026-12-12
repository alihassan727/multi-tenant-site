// "my-shop.localhost:3000" + "localhost:3000" -> "my-shop"
// "localhost:3000"        + "localhost:3000" -> null (main site)
// "other.com"             + "localhost:3000" -> null (not our domain)
export function getSubdomain(host, rootDomain) {
  if (!host || !rootDomain) return null

  const hostname = host.split(':')[0].toLowerCase()
  const rootHostname = rootDomain.split(':')[0].toLowerCase()

  if (hostname === rootHostname) return null
  if (!hostname.endsWith(`.${rootHostname}`)) return null

  const subdomain = hostname.slice(0, -(rootHostname.length + 1))

  // Only one level: a.b.localhost is not a store.
  if (!subdomain || subdomain.includes('.')) return null

  return subdomain
}
