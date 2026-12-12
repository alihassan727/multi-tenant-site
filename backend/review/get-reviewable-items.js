import { prisma } from '../prisma'

// Products from the customer's DELIVERED orders that have no review yet.
// One entry per product, even if the product is in more than one order.
export async function getReviewableItems(storeId, customerId) {
  if (!storeId || !customerId) return []

  const [orders, reviews] = await Promise.all([
    prisma.order.findMany({
      where: { storeId, customerId, status: 'DELIVERED' },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        orderNumber: true,
        items: {
          select: {
            productId: true,
            name: true,
            variant: true,
            product: { select: { imageUrl: true } },
          },
        },
      },
    }),
    prisma.review.findMany({
      where: { storeId, customerId },
      select: { productId: true },
    }),
  ])

  const reviewed = new Set(reviews.map((review) => review.productId))
  const seen = new Set()
  const items = []

  for (const order of orders) {
    for (const item of order.items) {
      if (!item.productId) continue
      if (reviewed.has(item.productId) || seen.has(item.productId)) continue

      seen.add(item.productId)
      items.push({
        productId: item.productId,
        name: item.name,
        variant: item.variant,
        imageUrl: item.product ? item.product.imageUrl : null,
        orderId: order.id,
        orderNumber: order.orderNumber,
      })
    }
  }

  return items
}
