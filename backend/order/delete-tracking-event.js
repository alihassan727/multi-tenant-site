'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'

// Removes ONE wrong timeline entry. The order status does not change back.
// Returns { ok: true } or { ok: false, error }.
export async function deleteTrackingEvent(eventId) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const store = await prisma.store.findUnique({ where: { ownerId: user.id } })
  if (!store) return { ok: false, error: 'Store not found.' }

  // id AND storeId together: another store's entry is not found.
  const event = await prisma.orderTrackingEvent.findFirst({
    where: { id: eventId, storeId: store.id },
  })
  if (!event) return { ok: false, error: 'Update not found.' }

  try {
    await prisma.orderTrackingEvent.delete({ where: { id: event.id } })
  } catch (error) {
    console.error('deleteTrackingEvent failed:', error)
    return { ok: false, error: 'Could not remove the update. Try again.' }
  }

  revalidatePath(`/dashboard/orders/${event.orderId}`)

  return { ok: true }
}
