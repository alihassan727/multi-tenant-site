import { prisma } from '../prisma'

// A product may have no category.
// If a category id is sent, it must belong to this store.
// Returns { id } or { error }.
export async function resolveCategoryId(storeId, categoryId) {
  if (!categoryId) return { id: null }

  const category = await prisma.category.findFirst({
    where: { id: String(categoryId), storeId },
    select: { id: true },
  })

  if (!category) return { error: 'Category not found.' }

  return { id: category.id }
}
