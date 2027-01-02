import { prisma } from '../prisma'

// Finds ONE order of this store, with its items and its tracking timeline.
// id AND storeId together: another store's order is not found.
export async function getOrder(storeId, id) {
  if (!id) return null

  return prisma.order.findFirst({
    where: { id, storeId },
    include: {
      items: { orderBy: { id: 'asc' } },
      // Newest update first.
      events: { orderBy: { happenedAt: 'desc' } },
    },
  })
}
