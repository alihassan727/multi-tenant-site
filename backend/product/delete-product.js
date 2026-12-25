'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { deleteImageFile } from '../storage/delete-image'

// Removes one product of the logged-in owner's store.
// The images of the product are removed from storage too.
// Returns { ok: true } or { ok: false, error }.
export async function deleteProduct(id) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  const product = await prisma.product.findFirst({
    where: { id, storeId: store.id },
    include: { images: true },
  })
  if (!product) return { ok: false, error: 'Product not found.' }

  try {
    // Images, options and values are removed by the database cascade.
    await prisma.product.delete({ where: { id: product.id } })

    // Delete all files together instead of one waiting for the next.
    await Promise.all(
      product.images.map((image) => deleteImageFile(image.url, store.id))
    )

    revalidatePath('/dashboard/products')
    return { ok: true }
  } catch {
    return { ok: false, error: 'Could not delete the product.' }
  }
}
