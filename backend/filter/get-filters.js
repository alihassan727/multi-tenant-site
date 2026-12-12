import { prisma } from '../prisma'

// Lists the filters of ONE store with their values, in display order.
export async function getFilters(storeId) {
  return prisma.filter.findMany({
    where: { storeId },
    orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    include: { values: { orderBy: [{ position: 'asc' }, { id: 'asc' }] } },
  })
}
