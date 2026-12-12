import { prisma } from '../prisma'

// Every product of ONE store with its stock, fewest pieces first.
// The storeId filter keeps stores apart.
export async function getInventory(storeId) {
  return prisma.product.findMany({
    where: { storeId },
    orderBy: [{ stock: 'asc' }, { name: 'asc' }],
    select: {
      id: true,
      name: true,
      stock: true,
      imageUrl: true,
      isActive: true,
      category: { select: { name: true } },
    },
  })
}
