'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { readStoreProfileInput } from './profile-input'

// Saves the Store Info of the logged-in owner's store.
// The store comes from ownerId, never from the client.
// Returns { ok: true } or { ok: false, error }.
export async function saveStoreProfile(input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const { error, data } = readStoreProfileInput(input)
  if (error) return { ok: false, error }

  const store = await prisma.store.findUnique({ where: { ownerId: user.id } })
  if (!store) return { ok: false, error: 'Store not found.' }

  try {
    await prisma.storeProfile.upsert({
      where: { storeId: store.id },
      create: { storeId: store.id, ...data },
      update: data,
    })
  } catch {
    return { ok: false, error: 'Could not save store info. Please try again.' }
  }

  revalidatePath('/dashboard/info')
  revalidatePath(`/store/${store.slug}`, 'layout')
  revalidatePath(`/store/${store.slug}/about`)
  revalidatePath(`/store/${store.slug}/contact`)
  return { ok: true }
}
