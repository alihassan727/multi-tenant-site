import { prisma } from '../prisma'

// Lists the advertisements of ONE store, in display order.
export async function getAds(storeId) {
  return prisma.advertisement.findMany({
    where: { storeId },
    orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
  })
}
