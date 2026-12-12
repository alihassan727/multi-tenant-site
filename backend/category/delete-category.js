'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'

// Removes one category of the logged-in owner's store.
// Products of that category stay, they only lose the category.
// Returns { ok: true } or { ok: false, error }.
export async function deleteCategory(id) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  const category = await prisma.category.findFirst({
    where: { id, storeId: store.id },
  })
  if (!category) return { ok: false, error: 'Category not found.' }

  try {
    // Products are not deleted: categoryId is set to null by the database.
    await prisma.category.delete({ where: { id: category.id } })

    revalidatePath('/dashboard/categories')
    revalidatePath('/dashboard/products')
    return { ok: true }
  } catch (error) {
    console.error('deleteCategory failed:', error)
    return { ok: false, error: 'Could not delete the category.' }
  }
}
