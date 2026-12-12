'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { readFilterInput } from './filter-input'

// Adds one filter and its values to the logged-in owner's store.
// Returns { ok: true, id } or { ok: false, error }.
export async function createFilter(input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const { error, data } = readFilterInput(input)
  if (error) return { ok: false, error }

  // Store comes from the owner, never from the form.
  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  const existing = await prisma.filter.findFirst({
    where: { storeId: store.id, name: data.name },
    select: { id: true },
  })
  if (existing) {
    return { ok: false, error: `The filter "${data.name}" already exists.` }
  }

  const count = await prisma.filter.count({ where: { storeId: store.id } })

  try {
    const filter = await prisma.filter.create({
      data: {
        storeId: store.id,
        name: data.name,
        position: count,
        values: {
          create: data.values.map((label, index) => ({ label, position: index })),
        },
      },
    })

    revalidatePath('/dashboard/filters')
    revalidatePath(`/store/${store.slug}`)
    return { ok: true, id: filter.id }
  } catch (err) {
    console.error('createFilter failed:', err)
    return { ok: false, error: 'Could not save the filter. Please try again.' }
  }
}
