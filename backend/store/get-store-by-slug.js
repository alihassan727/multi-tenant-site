import { cache } from 'react'
import { prisma } from '../prisma'

// The ONE place that finds a store by its subdomain slug.
// Every storefront page uses this helper.
// cache(): layout and page call it in the same request, so the lookup runs ONCE.
export const getStoreBySlug = cache(async (slug) => {
  if (!slug) return null

  return prisma.store.findUnique({
    where: { slug },
  })
})
