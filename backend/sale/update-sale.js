'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { readSaleInput } from './sale-input'

// Changes ONE sale of the logged-in owner's store.
// Returns { ok: true } or { ok: false, error }.
export async function updateSale(id, input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const { error, data, productIds } = readSaleInput(input)
  if (error) return { ok: false, error }

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  // findFirst with id AND storeId: another store's sale is not found.
  const sale = await prisma.sale.findFirst({
    where: { id, storeId: store.id },
  })
  if (!sale) return { ok: false, error: 'Sale not found.' }

  // Only this store's products can join this store's sale.
  const owned = productIds.length
    ? await prisma.product.findMany({
        where: { id: { in: productIds }, storeId: store.id },
        select: { id: true },
      })
    : []

  try {
    await prisma.sale.update({
      where: { id: sale.id },
      data: {
        ...data,
        products: { set: owned.map((product) => ({ id: product.id })) },
      },
    })
  } catch (err) {
    console.error('updateSale failed:', err)
    return { ok: false, error: 'Could not save the sale. Please try again.' }
  }

  revalidatePath('/dashboard/sales')
  revalidatePath(`/store/${store.slug}`)

  return { ok: true }
}
