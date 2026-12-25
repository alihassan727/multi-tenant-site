import { prisma } from '../prisma'

// Lists the sales of ONE store, in display order.
// Each sale carries the products it offers.
export async function getSales(storeId) {
  return prisma.sale.findMany({
    where: { storeId },
    orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
    include: {
      products: {
        orderBy: { name: 'asc' },
        select: { id: true, name: true, price: true, imageUrl: true },
      },
    },
  })
}
