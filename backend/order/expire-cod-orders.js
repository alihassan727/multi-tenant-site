import 'server-only'
import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import {
  groupOrderQuantities,
  restoreOrderStock,
} from './restore-order-stock'

// COD orders must be confirmed from the email link inside this window.
export const COD_CONFIRM_WINDOW_MS = 24 * 60 * 60 * 1000

// Cancels ONE unconfirmed COD order in ONE transaction. Safe if it runs
// twice or two requests race: only the first update wins. Stock is restored
// with the same helper as the other cancel flows.
export async function cancelUnconfirmedCodOrder({ storeId, orderId, now = new Date() }) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.order.updateMany({
      where: {
        id: orderId,
        storeId,
        paymentMethod: 'COD',
        status: 'PENDING',
        confirmExpiresAt: { lte: now },
      },
      data: { status: 'CANCELLED' },
    })
    if (updated.count !== 1) return false

    const order = await tx.order.findFirst({
      where: { id: orderId, storeId },
      select: {
        id: true,
        orderNumber: true,
        items: { select: { productId: true, quantity: true } },
      },
    })
    if (!order) throw new Error('ORDER_NOT_FOUND')

    await tx.orderTrackingEvent.create({
      data: {
        storeId,
        orderId: order.id,
        status: 'CANCELLED',
        note: 'Not confirmed within 24 hours',
        happenedAt: new Date(),
      },
    })

    const qtyByProduct = groupOrderQuantities(order.items)
    await restoreOrderStock(tx, {
      storeId,
      qtyByProduct,
      note: `Order #${order.orderNumber} not confirmed`,
    })

    return true
  })
}

// Lazy check for ONE order (confirm page, confirm action).
export async function expireCodOrderIfDue(storeId, orderId, now = new Date()) {
  let order
  try {
    order = await prisma.order.findFirst({
      where: { id: String(orderId || ''), storeId },
      select: { id: true, paymentMethod: true, status: true, confirmExpiresAt: true },
    })
  } catch {
    return { expired: false, cancelled: false }
  }

  if (!order) return { expired: false, cancelled: false }
  if (order.paymentMethod !== 'COD' || order.status !== 'PENDING') {
    return { expired: false, cancelled: false }
  }
  if (!order.confirmExpiresAt) return { expired: false, cancelled: false }
  if (now.getTime() < new Date(order.confirmExpiresAt).getTime()) {
    return { expired: false, cancelled: false }
  }

  try {
    const cancelled = await cancelUnconfirmedCodOrder({
      storeId,
      orderId: order.id,
      now,
    })
    return { expired: true, cancelled }
  } catch (error) {
    console.error(
      'expireCodOrderIfDue failed:',
      error && error.message ? error.message : error
    )
    return { expired: true, cancelled: false }
  }
}

// Cron batch: cancels every COD order that was not confirmed in time.
export async function expireUnconfirmedCodOrders(now = new Date()) {
  const due = await prisma.order.findMany({
    where: {
      paymentMethod: 'COD',
      status: 'PENDING',
      confirmExpiresAt: { lte: now },
    },
    select: { id: true, storeId: true, store: { select: { slug: true } } },
  })

  let cancelled = 0
  for (const order of due) {
    try {
      const ok = await cancelUnconfirmedCodOrder({
        storeId: order.storeId,
        orderId: order.id,
        now,
      })
      if (!ok) continue
      cancelled += 1
      revalidatePath(`/store/${order.store.slug}/order/${order.id}`)
      revalidatePath(`/store/${order.store.slug}/account/tracking`)
      revalidatePath(`/dashboard/orders/${order.id}`)
    } catch (error) {
      console.error(
        'Expire COD order failed:',
        error && error.message ? error.message : error
      )
    }
  }

  if (cancelled > 0) {
    revalidatePath('/dashboard/orders')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/inventory')
  }

  return { checked: due.length, cancelled }
}
