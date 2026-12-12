import { prisma } from '../prisma'

// Lists the sales of ONE store, in display order.
export async function getSales(storeId) {
  return prisma.sale.findMany({
    where: { storeId },
    orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
  })
}
