'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { readCategoryInput } from './category-input'

// Renames one category of the logged-in owner's store.
// Returns { ok: true } or { ok: false, error }.
export async function updateCategory(id, input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const { error, data } = readCategoryInput(input)
  if (error) return { ok: false, error }

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  // findFirst with id AND storeId: another store's category is not found.
  const category = await prisma.category.findFirst({
    where: { id, storeId: store.id },
  })
  if (!category) return { ok: false, error: 'Category not found.' }

  const existing = await prisma.category.findFirst({
    where: { storeId: store.id, name: data.name, id: { not: category.id } },
    select: { id: true },
  })
  if (existing) {
    return { ok: false, error: `The category "${data.name}" already exists.` }
  }

  try {
    await prisma.category.update({
      where: { id: category.id },
      data: {
        name: data.name,
        featured: data.featured,
        featuredImageUrl: data.featuredImageUrl,
      },
    })

    revalidatePath('/dashboard/categories')
    revalidatePath('/dashboard/products')
    revalidatePath(`/store/${store.slug}`)
    return { ok: true }
  } catch (error) {
    console.error('updateCategory failed:', error)
    return { ok: false, error: 'Could not save the category. Please try again.' }
  }
}
