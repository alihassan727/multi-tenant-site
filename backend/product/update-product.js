'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { readProductInput } from './product-input'
import { deleteImageFile } from '../storage/delete-image'
import { resolveCategoryId } from '../category/resolve-category'
import { resolveFilterValueIds } from '../filter/resolve-filter-values'

// Saves changes to one product of the logged-in owner's store.
// Old images and options are replaced by the ones in the form.
// Returns { ok: true } or { ok: false, error }.
export async function updateProduct(id, input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const { error, data } = readProductInput(input)
  if (error) return { ok: false, error }

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  // findFirst with id AND storeId: another store's product is not found.
  const product = await prisma.product.findFirst({
    where: { id, storeId: store.id },
    include: { images: true },
  })
  if (!product) return { ok: false, error: 'Product not found.' }

  const { images, options, categoryId, filterValueIds, ...fields } = data

  // The chosen category must belong to this store (or be empty).
  const category = await resolveCategoryId(store.id, categoryId)
  if (category.error) return { ok: false, error: category.error }

  // Every chosen filter value must belong to this store.
  const filters = await resolveFilterValueIds(store.id, filterValueIds)
  if (filters.error) return { ok: false, error: filters.error }

  try {
    await prisma.$transaction([
      prisma.product.update({
        where: { id: product.id },
        data: { ...fields, categoryId: category.id },
      }),
      prisma.productImage.deleteMany({ where: { productId: product.id } }),
      prisma.productOption.deleteMany({ where: { productId: product.id } }),
      prisma.productFilterValue.deleteMany({ where: { productId: product.id } }),
      prisma.productFilterValue.createMany({
        data: filters.ids.map((valueId) => ({ productId: product.id, valueId })),
      }),
      prisma.productImage.createMany({
        data: images.map((image) => ({ ...image, productId: product.id })),
      }),
      // Options need their values nested, so each one is its own query.
      ...options.map((option) =>
        prisma.productOption.create({
          data: { ...option, productId: product.id },
        })
      ),
      // Keep a history line when the admin changes the stock in this form.
      ...(product.stock === fields.stock
        ? []
        : [
            prisma.stockMove.create({
              data: {
                storeId: store.id,
                productId: product.id,
                type: 'MANUAL',
                change: fields.stock - product.stock,
                stockAfter: fields.stock,
                note: `Set from ${product.stock} to ${fields.stock}`,
              },
            }),
          ]),
    ])

    // Remove files that the admin took out of the form.
    const kept = new Set(images.map((image) => image.url))
    const removed = product.images
      .map((image) => image.url)
      .filter((url) => !kept.has(url))

    for (const url of removed) {
      await deleteImageFile(url)
    }

    revalidatePath('/dashboard/products')
    revalidatePath(`/dashboard/products/${product.id}`)
    revalidatePath(`/dashboard/products/${product.id}/edit`)
    revalidatePath('/dashboard/inventory')
    return { ok: true }
  } catch (error) {
    // Print the real reason in the terminal only, never on the page.
    console.error('updateProduct failed:', error)
    return { ok: false, error: 'Could not save the product. Please try again.' }
  }
}
