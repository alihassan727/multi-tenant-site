'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'

// Removes ONE filter of the owner's store, with its values.
// Products stay; they only lose these filter tags.
// Returns { ok: true } or { ok: false, error }.
export async function deleteFilter(id) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  const filter = await prisma.filter.findFirst({
    where: { id, storeId: store.id },
  })
  if (!filter) return { ok: false, error: 'Filter not found.' }

  try {
    // Values and product links go with it, by cascade.
    await prisma.filter.delete({ where: { id: filter.id } })
  } catch (err) {
    console.error('deleteFilter failed:', err)
    return { ok: false, error: 'Could not delete the filter. Please try again.' }
  }

  revalidatePath('/dashboard/filters')
  revalidatePath('/dashboard/products')
  revalidatePath(`/store/${store.slug}`)

  return { ok: true }
}
