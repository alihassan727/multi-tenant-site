import { prisma } from '../prisma'

// Map of productId -> highest live discount percent.
// Takes sales that already carry their products (for example store.sales).
export function salePercentsFromSales(sales = []) {
  const map = new Map()
  for (const sale of sales) {
    const percent = Number(sale.discountPercent) || 0
    if (percent <= 0) continue
    for (const product of sale.products || []) {
      if (percent > (map.get(product.id) || 0)) map.set(product.id, percent)
    }
  }
  return map
}

// Live sales of ONE store with the id of each product they offer.
export async function getActiveSalePercents(storeId) {
  const now = new Date()

  const sales = await prisma.sale.findMany({
    where: {
      storeId,
      isActive: true,
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
      ],
    },
    select: {
      discountPercent: true,
      products: { select: { id: true } },
    },
  })

  return salePercentsFromSales(sales)
}
