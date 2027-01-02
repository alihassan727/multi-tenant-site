'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { readDeliveryInput } from './delivery-input'

// Saves the delivery settings of the logged-in owner's store.
// The store comes from ownerId, never from the client.
// Returns { ok: true } or { ok: false, error }.
export async function saveDeliverySettings(input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const { error, data } = readDeliveryInput(input)
  if (error) return { ok: false, error }

  const store = await prisma.store.findUnique({ where: { ownerId: user.id } })
  if (!store) return { ok: false, error: 'Store not found.' }

  const saved = {
    deliveryEnabled: data.deliveryEnabled,
    defaultDeliveryCharge: data.defaultDeliveryCharge,
    freeDeliveryThreshold: data.freeDeliveryThreshold,
    defaultAppliesTo: data.defaultAppliesTo,
    combineMode: data.combineMode,
    deliveryNote: data.deliveryNote || null,
  }

  try {
    await prisma.storeDeliverySettings.upsert({
      where: { storeId: store.id },
      create: { storeId: store.id, ...saved },
      update: saved,
    })
  } catch {
    return { ok: false, error: 'Could not save delivery settings. Please try again.' }
  }

  revalidatePath('/dashboard/delivery')
  revalidatePath(`/store/${store.slug}`, 'layout')
  revalidatePath(`/store/${store.slug}/checkout`)
  return { ok: true }
}
