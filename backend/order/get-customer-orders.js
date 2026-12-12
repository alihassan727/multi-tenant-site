import { prisma } from '../prisma'

// Lists the orders of ONE customer in ONE store, newest first.
export async function getCustomerOrders(storeId, customerId) {
  if (!storeId || !customerId) return []

  return prisma.order.findMany({
    where: { storeId, customerId },
    orderBy: { createdAt: 'desc' },
    include: {
      items: { select: { id: true, name: true, quantity: true } },
      // Newest tracking update first.
      events: { orderBy: { happenedAt: 'desc' } },
    },
  })
}
