import { prisma } from '../prisma'
import { settleOne } from '../settle'
import { ORDER_STATUSES, orderStatusLabel } from '../order/order-status'

// Loaders for the Analytics page. Every query filters by storeId.
// Counting rules are the same as the overview page:
// - Only COD orders and PAID Safepay orders count. Unpaid Safepay is not a sale.
// - Cancelled orders are not counted as money and not as a sale.

function countedWhere(storeId) {
  return {
    storeId,
    OR: [{ paymentMethod: 'COD' }, { paymentStatus: 'PAID' }],
  }
}

function soldWhere(storeId) {
  return {
    ...countedWhere(storeId),
    status: { not: 'CANCELLED' },
  }
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

// First day of the month that is `monthsBack` months before this month.
// Months follow the server's time zone, same as the overview "today" card.
function monthStart(now, monthsBack) {
  return new Date(now.getFullYear(), now.getMonth() - monthsBack, 1)
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

// Monthly revenue and orders for the last `monthCount` months (oldest first).
// One query loads the orders, then the code buckets them by month.
export async function getMonthlySales(storeId, monthCount = 12, now = new Date()) {
  const firstMonth = monthStart(now, monthCount - 1)

  const result = await settleOne(
    prisma.order.findMany({
      where: { ...countedWhere(storeId), createdAt: { gte: firstMonth } },
      select: { createdAt: true, total: true, status: true },
    })
  )
  if (!result.ok) return result

  const buckets = []
  for (let index = 0; index < monthCount; index += 1) {
    const date = monthStart(now, monthCount - 1 - index)
    buckets.push({
      key: monthKey(date),
      label: `${MONTH_NAMES[date.getMonth()]} ${String(date.getFullYear()).slice(-2)}`,
      monthName: `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`,
      revenue: 0,
      orders: 0,
      cancelled: 0,
    })
  }

  const byKey = new Map(buckets.map((bucket) => [bucket.key, bucket]))

  for (const order of result.data) {
    const bucket = byKey.get(monthKey(order.createdAt))
    if (!bucket) continue

    bucket.orders += 1
    if (order.status === 'CANCELLED') {
      bucket.cancelled += 1
    } else {
      bucket.revenue += order.total
    }
  }

  const totals = buckets.reduce(
    (sum, bucket) => ({
      revenue: sum.revenue + bucket.revenue,
      orders: sum.orders + bucket.orders,
      cancelled: sum.cancelled + bucket.cancelled,
      soldOrders: sum.soldOrders + (bucket.orders - bucket.cancelled),
    }),
    { revenue: 0, orders: 0, cancelled: 0, soldOrders: 0 }
  )

  return { ok: true, data: { buckets, totals } }
}

// All-time totals for the summary cards.
export async function getOrderTotals(storeId) {
  const result = await settleOne(
    Promise.all([
      prisma.order.aggregate({
        where: soldWhere(storeId),
        _sum: { total: true },
        _count: { _all: true },
      }),
      prisma.order.count({ where: countedWhere(storeId) }),
      prisma.order.count({
        where: { ...countedWhere(storeId), status: 'DELIVERED' },
      }),
    ])
  )
  if (!result.ok) return result

  const [sold, allOrders, delivered] = result.data
  const revenue = Number(sold._sum.total || 0)
  const soldOrders = sold._count._all

  return {
    ok: true,
    data: {
      revenue,
      soldOrders,
      allOrders,
      delivered,
      cancelled: allOrders - soldOrders,
      average: soldOrders > 0 ? Math.round(revenue / soldOrders) : 0,
    },
  }
}

// How many orders sit in each status.
export async function getStatusBreakdown(storeId) {
  const result = await settleOne(
    prisma.order.groupBy({
      by: ['status'],
      where: countedWhere(storeId),
      _count: { _all: true },
    })
  )
  if (!result.ok) return result

  const counts = new Map(result.data.map((row) => [row.status, row._count._all]))

  return {
    ok: true,
    data: ORDER_STATUSES.map((status) => ({
      status,
      statusLabel: orderStatusLabel(status),
      count: counts.get(status) || 0,
    })),
  }
}

// COD vs Safepay (paid only). Unpaid Safepay orders are not sales.
export async function getPaymentBreakdown(storeId) {
  const result = await settleOne(
    Promise.all([
      prisma.order.aggregate({
        where: { ...soldWhere(storeId), paymentMethod: 'COD' },
        _sum: { total: true },
        _count: { _all: true },
      }),
      prisma.order.aggregate({
        where: { ...soldWhere(storeId), paymentMethod: 'SAFEPAY' },
        _sum: { total: true },
        _count: { _all: true },
      }),
    ])
  )
  if (!result.ok) return result

  const [cod, safepay] = result.data

  return {
    ok: true,
    data: [
      {
        method: 'COD',
        label: 'Cash on delivery',
        orders: cod._count._all,
        revenue: Number(cod._sum.total || 0),
      },
      {
        method: 'SAFEPAY',
        label: 'Safepay (paid online)',
        orders: safepay._count._all,
        revenue: Number(safepay._sum.total || 0),
      },
    ],
  }
}

// Best selling products by revenue (cancelled orders excluded).
// OrderItem has no storeId, so the filter goes through its order.
export async function getTopProducts(storeId, limit = 5) {
  const result = await settleOne(
    prisma.orderItem.findMany({
      where: { order: soldWhere(storeId) },
      select: {
        productId: true,
        name: true,
        variant: true,
        quantity: true,
        price: true,
      },
    })
  )
  if (!result.ok) return result

  const rows = new Map()
  for (const item of result.data) {
    // Same product with a different variant is a separate row.
    const key = item.productId || `${item.name}::${item.variant || ''}`
    const row = rows.get(key) || {
      name: item.name,
      variant: item.variant || '',
      quantity: 0,
      revenue: 0,
    }
    row.quantity += item.quantity
    row.revenue += item.price * item.quantity
    rows.set(key, row)
  }

  const top = [...rows.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit)

  return { ok: true, data: top }
}
