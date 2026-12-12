import { prisma } from '../prisma'

// Lists the categories of ONE store, oldest first.
// Each category carries how many products use it.
export async function getCategories(storeId) {
  return prisma.category.findMany({
    where: { storeId },
    orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    include: { _count: { select: { products: true } } },
  })
}
