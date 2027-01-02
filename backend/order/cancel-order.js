'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { getCurrentCustomer } from '../customer/get-current-customer'
import {
  groupOrderQuantities,
  restoreOrderStock,
} from './restore-order-stock'

const CANCEL_WINDOW_MS = 30 * 60 * 1000

// Lets the buyer cancel their own PENDING order within 30 minutes of placing it.
// Stock is given back (one StockMove per product). Returns { ok, error }.
export async function cancelOrder(storeSlug, orderId, token) {
  const slug = String(storeSlug || '').trim()
  if (!slug || !orderId) return { ok: false, error: 'Invalid request.' }

  const store = await prisma.store.findUnique({ where: { slug } })
  if (!store) return { ok: false, error: 'Store not found.' }

  const order = await prisma.order.findFirst({
    where: { id: orderId, storeId: store.id },
    include: { items: true },
  })
  if (!order) return { ok: false, error: 'Order not found.' }

  // Access control: store owner, the buying customer, or a guest with the token.
  const user = await getCurrentUser()
  let allowed = false
  if (user && store.ownerId === user.id) {
    allowed = true
  } else if (order.customerId) {
    const customer = await getCurrentCustomer(store.id)
    if (customer && customer.id === order.customerId) allowed = true
  } else if (token && order.trackingToken && String(token) === order.trackingToken) {
    allowed = true
  }
  if (!allowed) return { ok: false, error: 'You cannot cancel this order.' }

  // A paid order must not be cancelled here.
  if (order.paymentStatus === 'PAID') {
    return { ok: false, error: 'This order is already paid.' }
  }

  // Online payment orders need a refund check, so the store handles them.
  if (order.paymentMethod === 'SAFEPAY') {
    return {
      ok: false,
      error: 'Online payment orders cannot be cancelled here. Please contact the store.',
    }
  }

  // Only PENDING orders can be cancelled by the customer.
  if (order.status !== 'PENDING') {
    return { ok: false, error: 'This order can no longer be cancelled.' }
  }

  // 30 minute window from the time the order was placed.
  const ageMs = Date.now() - new Date(order.createdAt).getTime()
  if (ageMs < 0 || ageMs > CANCEL_WINDOW_MS) {
    return { ok: false, error: 'The 30 minute cancel window has passed.' }
  }

  // Restore stock: group quantities per product.
  const qtyByProduct = groupOrderQuantities(order.items)

  try {
    await prisma.$transaction(async (tx) => {
      // Atomic guard: only one cancel can win, even if two requests race.
      const updated = await tx.order.updateMany({
        where: { id: order.id, status: 'PENDING' },
        data: { status: 'CANCELLED' },
      })
      if (updated.count !== 1) {
        throw new Error('ALREADY_CHANGED')
      }

      await tx.orderTrackingEvent.create({
        data: {
          storeId: store.id,
          orderId: order.id,
          status: 'CANCELLED',
          note: 'Cancelled by customer within 30 minutes.',
          happenedAt: new Date(),
        },
      })

      // Same shared stock restore helper as the expiry cancel.
      await restoreOrderStock(tx, {
        storeId: store.id,
        qtyByProduct,
        note: `Order #${order.orderNumber} cancelled by customer`,
      })
    })
  } catch (error) {
    if (String(error && error.message) === 'ALREADY_CHANGED') {
      return { ok: false, error: 'This order can no longer be cancelled.' }
    }
    console.error('cancelOrder failed:', error)
    return { ok: false, error: 'Could not cancel the order. Please try again.' }
  }

  revalidatePath(`/store/${store.slug}/order/${order.id}`)
  revalidatePath(`/store/${store.slug}/account/tracking`)
  revalidatePath(`/store/${store.slug}/account/orders`)
  revalidatePath('/dashboard/orders')
  revalidatePath(`/dashboard/orders/${order.id}`)

  return { ok: true }
}