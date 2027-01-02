import { prisma } from '../prisma'
import { settleOne } from '../settle'
import { formatPrice } from '../product/format-price'
import { orderStatusLabel } from '../order/order-status'

// Loaders for the overview page. Every card has its own loader, so each
// query runs and fails on its own. All filters use storeId.

// Midnight of today, in the server's time zone.
function startOfToday() {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  return date
}

// Unpaid Safepay orders are not sales. Only COD orders and PAID Safepay
// orders count in revenue, sales and order stats.
function countedWhere(storeId) {
  return {
    storeId,
    OR: [{ paymentMethod: 'COD' }, { paymentStatus: 'PAID' }],
  }
}

// Cancelled orders are not counted as money and not as a sale.
function soldFilter(storeId) {
  return {
    ...countedWhere(storeId),
    status: { not: 'CANCELLED' },
  }
}

export async function getRevenue(storeId) {
  const result = await settleOne(
    prisma.order.aggregate({
      where: soldFilter(storeId),
      _sum: { total: true },
    })
  )
  if (!result.ok) return result

  return { ok: true, data: Number(result.data._sum.total || 0) }
}

export async function getOrderCount(storeId) {
  return settleOne(prisma.order.count({ where: countedWhere(storeId) }))
}

export async function getTodaySales(storeId) {
  const result = await settleOne(
    prisma.order.aggregate({
      where: { ...soldFilter(storeId), createdAt: { gte: startOfToday() } },
      _sum: { total: true },
      _count: { _all: true },
    })
  )
  if (!result.ok) return result

  return {
    ok: true,
    data: {
      total: Number(result.data._sum.total || 0),
      orders: result.data._count._all,
    },
  }
}

export async function getPendingOrders(storeId) {
  return settleOne(
    prisma.order.count({
      where: { ...countedWhere(storeId), status: 'PENDING' },
    })
  )
}

export async function getProductCount(storeId) {
  return settleOne(prisma.product.count({ where: { storeId } }))
}

function formatDate(date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
  }).format(date)
}

export async function getRecentOrders(storeId) {
  const result = await settleOne(
    prisma.order.findMany({
      where: countedWhere(storeId),
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { items: { select: { quantity: true } } },
    })
  )
  if (!result.ok) return result

  // Plain text fields only, so the card can load from a server action too.
  const orders = result.data.map((order) => {
    const pieces = order.items.reduce((sum, item) => sum + item.quantity, 0)

    return {
      id: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      dateLabel: formatDate(order.createdAt),
      itemsLabel: pieces === 1 ? '1 item' : `${pieces} items`,
      totalLabel: formatPrice(order.total),
      status: order.status.toLowerCase(),
      statusLabel: orderStatusLabel(order.status),
    }
  })

  return { ok: true, data: orders }
}
