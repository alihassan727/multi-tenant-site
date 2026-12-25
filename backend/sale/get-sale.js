import { prisma } from '../prisma'

// One sale of ONE store, with its active products, for the customer page.
// A sale that is hidden or outside its dates is not found.
export async function getSale(storeId, saleId) {
  const now = new Date()

  return prisma.sale.findFirst({
    where: {
      id: saleId,
      storeId,
      isActive: true,
      // Live window: started already, not ended yet.
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
      ],
    },
    include: {
      products: {
        where: { isActive: true },
        orderBy: { name: 'asc' },
      },
    },
  })
}
