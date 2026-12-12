'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'

// Sets the stock of ONE product of the logged-in owner's store.
// The change is written to the stock history in the same transaction,
// so the number and its record never disagree.
// Returns { ok: true } or { ok: false, error }.
export async function updateStock(id, value) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const stock = Number(value)
  if (!Number.isInteger(stock) || stock < 0) {
    return { ok: false, error: 'Stock must be a whole number, zero or more.' }
  }

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  // id AND storeId: another store's product is not found.
  const product = await prisma.product.findFirst({
    where: { id, storeId: store.id },
    select: { id: true, stock: true },
  })
  if (!product) return { ok: false, error: 'Product not found.' }

  const diff = stock - product.stock
  if (diff === 0) return { ok: true }

  try {
    await prisma.$transaction([
      prisma.product.update({
        where: { id: product.id },
        data: { stock },
      }),
      prisma.stockMove.create({
        data: {
          storeId: store.id,
          productId: product.id,
          type: 'MANUAL',
          change: diff,
          stockAfter: stock,
          note: `Set from ${product.stock} to ${stock}`,
        },
      }),
    ])

    revalidatePath('/dashboard/inventory')
    revalidatePath('/dashboard/products')
    revalidatePath(`/dashboard/products/${product.id}`)
    revalidatePath('/dashboard')
    return { ok: true }
  } catch (error) {
    console.error('updateStock failed:', error)
    return { ok: false, error: 'Could not save the stock. Try again.' }
  }
}
