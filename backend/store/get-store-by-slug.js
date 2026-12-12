import { prisma } from '../prisma'

// The ONE place that finds a store by its subdomain slug.
// Every storefront page uses this helper.
export async function getStoreBySlug(slug) {
  if (!slug) return null

  return prisma.store.findUnique({
    where: { slug },
  })
}
