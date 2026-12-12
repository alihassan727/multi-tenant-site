import { prisma } from '../prisma'

// Lists the products of ONE store, newest first.
// The storeId filter is required: it keeps stores apart.
// Each product carries its category name, for the list column.
export async function getProducts(storeId) {
  return prisma.product.findMany({
    where: { storeId },
    orderBy: { createdAt: 'desc' },
    include: {
      category: { select: { id: true, name: true } },
      // Filter values let the storefront filter without a second query.
      filterValues: { select: { valueId: true } },
    },
  })
}
