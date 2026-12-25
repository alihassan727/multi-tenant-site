import { prisma } from '../prisma'

// Loads everything the store home page needs, in ONE query:
// the store, its features, its active sales, and its featured categories.
export async function getStoreHome(slug) {
  if (!slug) return null

  return prisma.store.findUnique({
    where: { slug },
    include: {
      features: { orderBy: [{ position: 'asc' }, { id: 'asc' }] },
      sales: {
        // Only a live sale shows: switched on AND today inside its dates.
        where: {
          isActive: true,
          AND: [
            { OR: [{ startsAt: null }, { startsAt: { lte: new Date() } }] },
            { OR: [{ endsAt: null }, { endsAt: { gte: new Date() } }] },
          ],
        },
        orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
        // Product ids let the storefront show sale prices on normal cards.
        include: { products: { select: { id: true } } },
      },
      categories: {
        where: { featured: true },
        orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      },
      filters: {
        orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
        include: { values: { orderBy: [{ position: 'asc' }, { id: 'asc' }] } },
      },
      ads: {
        where: { isActive: true },
        orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
      },
    },
  })
}
