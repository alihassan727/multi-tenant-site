'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'

// Saves the expected delivery date of ONE order of this owner's store.
// An empty value removes the date.
// Returns { ok: true } or { ok: false, error }.
export async function setExpectedDelivery(orderId, value) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const day = String(value || '').trim()
  let expectedDeliveryAt = null

  if (day) {
    // The input gives YYYY-MM-DD. Noon UTC keeps the same day in most zones.
    const parsed = new Date(`${day}T12:00:00Z`)
    if (Number.isNaN(parsed.getTime())) {
      return { ok: false, error: 'Please choose a valid date.' }
    }
    expectedDeliveryAt = parsed
  }

  const store = await prisma.store.findUnique({ where: { ownerId: user.id } })
  if (!store) return { ok: false, error: 'Store not found.' }

  // id AND storeId together: another store's order is not found.
  const order = await prisma.order.findFirst({
    where: { id: orderId, storeId: store.id },
  })
  if (!order) return { ok: false, error: 'Order not found.' }

  try {
    await prisma.order.update({
      where: { id: order.id },
      data: { expectedDeliveryAt },
    })
  } catch (error) {
    console.error('setExpectedDelivery failed:', error)
    return { ok: false, error: 'Could not save the date. Please try again.' }
  }

  revalidatePath(`/dashboard/orders/${order.id}`)

  return { ok: true }
}
