import { prisma } from '../prisma'

// Numbers for the overview page of ONE store.
// Cancelled orders are not counted as money and not as a sale.
export async function getOverview(storeId) {
  // Midnight of today, in the server's time zone.
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)

  const paidOrders = { storeId, status: { not: 'CANCELLED' } }

  const [
    productCount,
    orderCount,
    revenue,
    today,
    pendingOrders,
    recentOrders,
  ] = await Promise.all([
    prisma.product.count({ where: { storeId } }),
    prisma.order.count({ where: { storeId } }),
    prisma.order.aggregate({ where: paidOrders, _sum: { total: true } }),
    prisma.order.aggregate({
      where: { ...paidOrders, createdAt: { gte: startOfToday } },
      _sum: { total: true },
      _count: { _all: true },
    }),
    prisma.order.count({ where: { storeId, status: 'PENDING' } }),
    prisma.order.findMany({
      where: { storeId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { items: { select: { quantity: true } } },
    }),
  ])

  return {
    productCount,
    orderCount,
    revenue: revenue._sum.total || 0,
    todaySales: today._sum.total || 0,
    todayOrders: today._count._all,
    pendingOrders,
    recentOrders,
  }
}
