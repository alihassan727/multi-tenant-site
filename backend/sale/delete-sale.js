'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'

// Deletes ONE sale of the logged-in owner's store.
// Returns { ok: true } or { ok: false, error }.
export async function deleteSale(id) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  const sale = await prisma.sale.findFirst({
    where: { id, storeId: store.id },
  })
  if (!sale) return { ok: false, error: 'Sale not found.' }

  try {
    await prisma.sale.delete({ where: { id: sale.id } })
  } catch (err) {
    console.error('deleteSale failed:', err)
    return { ok: false, error: 'Could not delete the sale. Please try again.' }
  }

  revalidatePath('/dashboard/sales')
  revalidatePath(`/store/${store.slug}`)

  return { ok: true }
}
