'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { canChangeStatus, ORDER_STATUSES } from './order-status'
import { isOwnBucketImage } from '../storage/image-url'

// Adds ONE update to an order's delivery timeline and moves the order
// to that step. The admin writes the note, the time and an optional photo.
// Returns { ok: true } or { ok: false, error }.
export async function addTrackingEvent(orderId, input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const status = String((input && input.status) || '').trim()
  const note = String((input && input.note) || '').trim()
  const imageUrl = String((input && input.imageUrl) || '').trim()
  const happenedAtRaw = (input && input.happenedAt) || ''

  if (!ORDER_STATUSES.includes(status)) {
    return { ok: false, error: 'Please choose a step.' }
  }

  if (note.length > 200) {
    return { ok: false, error: 'The note must be 200 characters or fewer.' }
  }
  if (imageUrl && !isOwnBucketImage(imageUrl)) {
    return { ok: false, error: 'The photo link is not valid.' }
  }

  const happenedAt = happenedAtRaw ? new Date(happenedAtRaw) : new Date()
  if (Number.isNaN(happenedAt.getTime())) {
    return { ok: false, error: 'Please choose a valid date and time.' }
  }

  const store = await prisma.store.findUnique({ where: { ownerId: user.id } })
  if (!store) return { ok: false, error: 'Store not found.' }

  // id AND storeId together: another store's order is not found.
  const order = await prisma.order.findFirst({
    where: { id: orderId, storeId: store.id },
    include: { items: true },
  })
  if (!order) return { ok: false, error: 'Order not found.' }

  if (!canChangeStatus(order.status, status)) {
    return { ok: false, error: 'This step is not allowed for this order.' }
  }

  // Admin confirms an unpaid Safepay order (for example when the webhook was
  // missed but the money arrived). Mark it paid so it leaves "Awaiting
  // payment" and the expiry cron never cancels it.
  const confirmingUnpaidSafepay =
    status === 'CONFIRMED' &&
    order.paymentMethod === 'SAFEPAY' &&
    (order.paymentStatus === 'PENDING' || order.paymentStatus === 'FAILED')

  // A cancelled order gives its pieces back to stock (one move per product).
  const qtyByProduct = new Map()
  if (status === 'CANCELLED') {
    for (const item of order.items) {
      if (!item.productId) continue
      qtyByProduct.set(
        item.productId,
        (qtyByProduct.get(item.productId) || 0) + item.quantity
      )
    }
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: {
          status,
          ...(confirmingUnpaidSafepay
            ? { paymentStatus: 'PAID', paidAt: new Date() }
            : {}),
        },
      })
      await tx.orderTrackingEvent.create({
        data: {
          storeId: store.id,
          orderId: order.id,
          status,
          note: note || null,
          imageUrl: imageUrl || null,
          happenedAt,
        },
      })

      if (qtyByProduct.size > 0) {
        // One query finds every product of this store (deleted ones are skipped).
        const owned = await tx.product.findMany({
          where: { id: { in: [...qtyByProduct.keys()] }, storeId: store.id },
          select: { id: true },
        })
        const ownedIds = new Set(owned.map((product) => product.id))
        const moves = []

        for (const [productId, qty] of qtyByProduct.entries()) {
          if (!ownedIds.has(productId)) continue

          const updated = await tx.product.update({
            where: { id: productId },
            data: { stock: { increment: qty } },
            select: { stock: true },
          })

          moves.push({
            storeId: store.id,
            productId,
            type: 'CANCEL',
            change: qty,
            stockAfter: updated.stock,
            note: `Order #${order.orderNumber} cancelled`,
          })
        }

        // All history lines in one query instead of one per product.
        if (moves.length > 0) {
          await tx.stockMove.createMany({ data: moves })
        }
      }
    })
  } catch (error) {
    console.error('addTrackingEvent failed:', error)
    return { ok: false, error: 'Could not save the update. Please try again.' }
  }

  revalidatePath('/dashboard/orders')
  revalidatePath(`/dashboard/orders/${order.id}`)
  revalidatePath('/dashboard')

  return { ok: true, status }
}
