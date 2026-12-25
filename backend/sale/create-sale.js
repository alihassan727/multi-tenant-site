'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { readSaleInput } from './sale-input'

// Adds one sale card to the logged-in owner's store.
// Returns { ok: true, id } or { ok: false, error }.
export async function createSale(input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const { error, data, productIds } = readSaleInput(input)
  if (error) return { ok: false, error }

  // Store comes from the owner, never from the form.
  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  // Only this store's products can join this store's sale.
  const owned = productIds.length
    ? await prisma.product.findMany({
        where: { id: { in: productIds }, storeId: store.id },
        select: { id: true },
      })
    : []

  try {
    const sale = await prisma.sale.create({
      data: {
        ...data,
        storeId: store.id,
        products: { connect: owned.map((product) => ({ id: product.id })) },
      },
    })

    revalidatePath('/dashboard/sales')
    revalidatePath(`/store/${store.slug}`)
    return { ok: true, id: sale.id }
  } catch (err) {
    console.error('createSale failed:', err)
    return { ok: false, error: 'Could not save the sale. Please try again.' }
  }
}
