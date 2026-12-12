'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { canChangeStatus, ORDER_STATUSES } from './order-status'

function isHttpUrl(value) {
  return /^https?:\/\/.+/i.test(value)
}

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
  if (imageUrl && !isHttpUrl(imageUrl)) {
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
  })
  if (!order) return { ok: false, error: 'Order not found.' }

  if (!canChangeStatus(order.status, status)) {
    return { ok: false, error: 'This step is not allowed for this order.' }
  }

  try {
    await prisma.$transaction([
      prisma.order.update({
        where: { id: order.id },
        data: { status },
      }),
      prisma.orderTrackingEvent.create({
        data: {
          storeId: store.id,
          orderId: order.id,
          status,
          note: note || null,
          imageUrl: imageUrl || null,
          happenedAt,
        },
      }),
    ])
  } catch (error) {
    console.error('addTrackingEvent failed:', error)
    return { ok: false, error: 'Could not save the update. Please try again.' }
  }

  revalidatePath('/dashboard/orders')
  revalidatePath(`/dashboard/orders/${order.id}`)
  revalidatePath('/dashboard')

  return { ok: true, status }
}
