'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { readProductInput } from './product-input'
import { resolveCategoryId } from '../category/resolve-category'
import { resolveFilterValueIds } from '../filter/resolve-filter-values'

// Adds a product to the logged-in owner's store.
// Images and options are saved with the product in one query.
// Returns { ok: true, id } or { ok: false, error }.
export async function createProduct(input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const { error, data } = readProductInput(input)
  if (error) return { ok: false, error }

  // Store comes from the owner, never from the form.
  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  const { images, options, categoryId, filterValueIds, ...fields } = data

  // The chosen category must belong to this store.
  const category = await resolveCategoryId(store.id, categoryId)
  if (category.error) return { ok: false, error: category.error }

  // Every chosen filter value must belong to this store too.
  const filters = await resolveFilterValueIds(store.id, filterValueIds)
  if (filters.error) return { ok: false, error: filters.error }

  try {
    const product = await prisma.product.create({
      data: {
        ...fields,
        categoryId: category.id,
        storeId: store.id,
        images: { create: images },
        options: { create: options },
        filterValues: {
          create: filters.ids.map((valueId) => ({ valueId })),
        },
        // Opening stock is the first line of the stock history.
        ...(fields.stock > 0
          ? {
              stockMoves: {
                create: {
                  storeId: store.id,
                  type: 'MANUAL',
                  change: fields.stock,
                  stockAfter: fields.stock,
                  note: 'Product added',
                },
              },
            }
          : {}),
      },
    })

    revalidatePath('/dashboard/products')
    revalidatePath('/dashboard/inventory')
    return { ok: true, id: product.id }
  } catch (error) {
    // Print the real reason in the terminal only, never on the page.
    console.error('createProduct failed:', error)
    return { ok: false, error: 'Could not save the product. Please try again.' }
  }
}
