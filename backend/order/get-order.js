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

// Finds ONE order of this store by the secret token in the COD confirmation
// email link. Token AND storeId together: another store's order is not found.
export async function getOrderByConfirmToken(storeId, token) {
  if (!token) return null

  return prisma.order.findFirst({
    where: { storeId, confirmToken: String(token) },
    include: { items: { orderBy: { id: 'asc' } } },
  })
}
