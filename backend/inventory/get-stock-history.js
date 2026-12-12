import { prisma } from '../prisma'

// Stock history of ONE store, newest first.
// Pass productId to see the history of a single product.
export async function getStockHistory(storeId, options = {}) {
  const take = options.take || 50
  const where = { storeId }
  if (options.productId) where.productId = options.productId

  return prisma.stockMove.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take,
    include: { product: { select: { id: true, name: true } } },
  })
}
