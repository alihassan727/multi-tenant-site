import 'server-only'
import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import {
  groupOrderQuantities,
  restoreOrderStock,
} from '../order/restore-order-stock'

// Safepay orders must be paid inside this window. A retry never extends it.
export const PAYMENT_WINDOW_MS = 15 * 60 * 1000

// Deadline of an order. Old Safepay orders without paymentExpiresAt use
// createdAt + 15 minutes, so they expire too.
export function paymentDeadline(order) {
  if (order.paymentExpiresAt) return new Date(order.paymentExpiresAt)
  return new Date(new Date(order.createdAt).getTime() + PAYMENT_WINDOW_MS)
}

// Cancels ONE expired unpaid Safepay order in ONE transaction with a
// conditional updateMany. It is idempotent and safe if it runs twice or two
// requests race: only the first update wins, the rest do nothing.
// Stock is restored with the SAME helper as the normal cancel flow.
export async function cancelExpiredSafepayOrder({ storeId, orderId }) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.order.updateMany({
      where: {
        id: orderId,
        storeId,
        paymentMethod: 'SAFEPAY',
        paymentStatus: { in: ['PENDING', 'FAILED'] },
        status: { not: 'CANCELLED' },
      },
      data: { status: 'CANCELLED', paymentStatus: 'CANCELLED' },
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
        note: 'Payment window expired',
        happenedAt: new Date(),
      },
    })

    const qtyByProduct = groupOrderQuantities(order.items)
    await restoreOrderStock(tx, {
      storeId,
      qtyByProduct,
      note: `Order #${order.orderNumber} payment window expired`,
    })

    return true
  })
}

// Lazy check for ONE order (order page, poller, "Pay now").
// Returns { expired, cancelled }. If expired is true the caller must refuse
// a new payment, even when the cancel itself failed.
export async function expireOrderIfDue(storeId, orderId, now = new Date()) {
  let order
  try {
    order = await prisma.order.findFirst({
      where: { id: String(orderId || ''), storeId },
      select: {
        id: true,
        paymentMethod: true,
        paymentStatus: true,
        status: true,
        paymentExpiresAt: true,
        createdAt: true,
      },
    })
  } catch {
    return { expired: false, cancelled: false }
  }

  if (!order) return { expired: false, cancelled: false }
  if (order.paymentMethod !== 'SAFEPAY') return { expired: false, cancelled: false }
  if (order.paymentStatus === 'PAID' || order.status === 'CANCELLED') {
    return { expired: false, cancelled: false }
  }
  if (now.getTime() < paymentDeadline(order).getTime()) {
    return { expired: false, cancelled: false }
  }

  try {
    const cancelled = await cancelExpiredSafepayOrder({
      storeId,
      orderId: order.id,
    })
    return { expired: true, cancelled }
  } catch (error) {
    console.error(
      'expireOrderIfDue failed:',
      error && error.message ? error.message : error
    )
    return { expired: true, cancelled: false }
  }
}

// Cron batch: finds every unpaid Safepay order past its window and cancels
// each one. Only the cron route calls this (it revalidates pages).
export async function expireUnpaidSafepayOrders(now = new Date()) {
  const fallbackCutoff = new Date(now.getTime() - PAYMENT_WINDOW_MS)

  const due = await prisma.order.findMany({
    where: {
      paymentMethod: 'SAFEPAY',
      paymentStatus: { in: ['PENDING', 'FAILED'] },
      status: { not: 'CANCELLED' },
      OR: [
        { paymentExpiresAt: { lte: now } },
        { paymentExpiresAt: null, createdAt: { lte: fallbackCutoff } },
      ],
    },
    select: { id: true, storeId: true, store: { select: { slug: true } } },
  })

  let cancelled = 0
  for (const order of due) {
    try {
      const ok = await cancelExpiredSafepayOrder({
        storeId: order.storeId,
        orderId: order.id,
      })
      if (!ok) continue
      cancelled += 1
      revalidatePath(`/store/${order.store.slug}/order/${order.id}`)
      revalidatePath(`/dashboard/orders/${order.id}`)
    } catch (error) {
      // Generic message only: no tokens, no payment payload.
      console.error(
        'Expire order failed:',
        error && error.message ? error.message : error
      )
    }
  }

  if (cancelled > 0) {
    revalidatePath('/dashboard/orders')
    revalidatePath('/dashboard')
  }

  return { checked: due.length, cancelled }
}
