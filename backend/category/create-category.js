'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { readCategoryInput } from './category-input'

// Adds a category to the logged-in owner's store.
// Returns { ok: true, id } or { ok: false, error }.
export async function createCategory(input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const { error, data } = readCategoryInput(input)
  if (error) return { ok: false, error }

  // Store comes from the owner, never from the form.
  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  // Same name twice in one store: tell the admin in plain words.
  const existing = await prisma.category.findFirst({
    where: { storeId: store.id, name: data.name },
    select: { id: true },
  })
  if (existing) {
    return { ok: false, error: `The category "${data.name}" already exists.` }
  }

  const count = await prisma.category.count({ where: { storeId: store.id } })

  try {
    const category = await prisma.category.create({
      data: {
        name: data.name,
        featured: data.featured,
        featuredImageUrl: data.featuredImageUrl,
        storeId: store.id,
        position: count,
      },
    })

    revalidatePath('/dashboard/categories')
    revalidatePath('/dashboard/products')
    revalidatePath(`/store/${store.slug}`)
    return { ok: true, id: category.id }
  } catch (error) {
    console.error('createCategory failed:', error)
    return { ok: false, error: 'Could not save the category. Please try again.' }
  }
}
