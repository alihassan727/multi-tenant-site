'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { readAdInput } from './ad-input'

// Changes ONE advertisement of the logged-in owner's store.
// Returns { ok: true } or { ok: false, error }.
export async function updateAd(id, input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const { error, data } = readAdInput(input)
  if (error) return { ok: false, error }

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  // findFirst with id AND storeId: another store's ad is not found.
  const ad = await prisma.advertisement.findFirst({
    where: { id, storeId: store.id },
  })
  if (!ad) return { ok: false, error: 'Advertisement not found.' }

  try {
    await prisma.advertisement.update({ where: { id: ad.id }, data })
  } catch (err) {
    console.error('updateAd failed:', err)
    return { ok: false, error: 'Could not save the advertisement. Please try again.' }
  }

  revalidatePath('/dashboard/ads')
  revalidatePath(`/store/${store.slug}`)

  return { ok: true }
}
