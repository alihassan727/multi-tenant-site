'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { readAdInput } from './ad-input'

// Adds one advertisement to the logged-in owner's store.
// Returns { ok: true, id } or { ok: false, error }.
export async function createAd(input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const { error, data } = readAdInput(input)
  if (error) return { ok: false, error }

  // Store comes from the owner, never from the form.
  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  try {
    const ad = await prisma.advertisement.create({
      data: { ...data, storeId: store.id },
    })

    revalidatePath('/dashboard/ads')
    revalidatePath(`/store/${store.slug}`)
    return { ok: true, id: ad.id }
  } catch (err) {
    console.error('createAd failed:', err)
    return { ok: false, error: 'Could not save the advertisement. Please try again.' }
  }
}
