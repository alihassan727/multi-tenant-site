import { prisma } from '../prisma'

// Lists the reviews of ONE customer in ONE store, newest first.
export async function getCustomerReviews(storeId, customerId) {
  if (!storeId || !customerId) return []

  return prisma.review.findMany({
    where: { storeId, customerId },
    orderBy: { createdAt: 'desc' },
    include: {
      product: { select: { id: true, name: true, imageUrl: true } },
    },
  })
}
