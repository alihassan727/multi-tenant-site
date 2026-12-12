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

  const { error, data } = readSaleInput(input)
  if (error) return { ok: false, error }

  // Store comes from the owner, never from the form.
  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  try {
    const sale = await prisma.sale.create({
      data: { ...data, storeId: store.id },
    })

    revalidatePath('/dashboard/sales')
    revalidatePath(`/store/${store.slug}`)
    return { ok: true, id: sale.id }
  } catch (err) {
    console.error('createSale failed:', err)
    return { ok: false, error: 'Could not save the sale. Please try again.' }
  }
}
