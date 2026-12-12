'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'

// Deletes ONE advertisement of the logged-in owner's store.
// Returns { ok: true } or { ok: false, error }.
export async function deleteAd(id) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  const ad = await prisma.advertisement.findFirst({
    where: { id, storeId: store.id },
  })
  if (!ad) return { ok: false, error: 'Advertisement not found.' }

  try {
    await prisma.advertisement.delete({ where: { id: ad.id } })
  } catch (err) {
    console.error('deleteAd failed:', err)
    return { ok: false, error: 'Could not delete the advertisement. Please try again.' }
  }

  revalidatePath('/dashboard/ads')
  revalidatePath(`/store/${store.slug}`)

  return { ok: true }
}
