'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { readFilterInput } from './filter-input'

// Saves the name and the values of ONE filter of the owner's store.
// The value list is replaced: a removed value also leaves its products.
// Returns { ok: true } or { ok: false, error }.
export async function updateFilter(id, input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const { error, data } = readFilterInput(input)
  if (error) return { ok: false, error }

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  // findFirst with id AND storeId: another store's filter is not found.
  const filter = await prisma.filter.findFirst({
    where: { id, storeId: store.id },
  })
  if (!filter) return { ok: false, error: 'Filter not found.' }

  const existing = await prisma.filter.findFirst({
    where: {
      storeId: store.id,
      name: data.name,
      id: { not: filter.id },
    },
    select: { id: true },
  })
  if (existing) {
    return { ok: false, error: `The filter "${data.name}" already exists.` }
  }

  try {
    await prisma.$transaction([
      prisma.filter.update({
        where: { id: filter.id },
        data: { name: data.name },
      }),
      prisma.filterValue.deleteMany({ where: { filterId: filter.id } }),
      prisma.filterValue.createMany({
        data: data.values.map((label, index) => ({
          filterId: filter.id,
          label,
          position: index,
        })),
      }),
    ])
  } catch (err) {
    console.error('updateFilter failed:', err)
    return { ok: false, error: 'Could not save the filter. Please try again.' }
  }

  revalidatePath('/dashboard/filters')
  revalidatePath('/dashboard/products')
  revalidatePath(`/store/${store.slug}`)

  return { ok: true }
}
