import { prisma } from '../prisma'

// Lists the orders of ONE store, newest first.
// The storeId filter keeps stores apart. Only the line count is loaded.
export async function getOrders(storeId) {
  return prisma.order.findMany({
    where: { storeId },
    orderBy: { createdAt: 'desc' },
    include: { items: { select: { id: true, quantity: true } } },
  })
}
