'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentCustomer } from '../customer/get-current-customer'
import { rateLimit, clientIp } from '../rate-limit'

// Saves one review of one product by the logged-in customer.
// A review needs a DELIVERED order of this customer with that product.
// Returns { ok: true } or { ok: false, error }.
export async function createReview(storeSlug, payload) {
  try {
    const rl = rateLimit(`review:${clientIp()}`, 10, 60 * 1000)
    if (!rl.ok) return { ok: false, error: 'Too many requests. Please try again later.' }

    const store = await prisma.store.findUnique({ where: { slug: storeSlug } })
    if (!store) return { ok: false, error: 'Store not found.' }

    const customer = await getCurrentCustomer(store.id)
    if (!customer) return { ok: false, error: 'Please login to write a review.' }

    const productId = String((payload && payload.productId) || '')
    const rating = Number(payload && payload.rating)
    const comment = String((payload && payload.comment) || '').trim()

    if (!productId) return { ok: false, error: 'Product not found.' }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return { ok: false, error: 'Please choose 1 to 5 stars.' }
    }
    if (comment.length > 500) {
      return { ok: false, error: 'Review is too long. Use 500 characters or less.' }
    }

    const product = await prisma.product.findFirst({
      where: { id: productId, storeId: store.id },
      select: { id: true },
    })
    if (!product) return { ok: false, error: 'Product not found.' }

    // Only a delivered order of this customer counts.
    const order = await prisma.order.findFirst({
      where: {
        storeId: store.id,
        customerId: customer.id,
        status: 'DELIVERED',
        items: { some: { productId } },
      },
      orderBy: { createdAt: 'desc' },
      select: { id: true },
    })
    if (!order) {
      return { ok: false, error: 'You can review this product after it is delivered.' }
    }

    const existing = await prisma.review.findUnique({
      where: {
        customerId_productId: { customerId: customer.id, productId },
      },
      select: { id: true },
    })
    if (existing) {
      return { ok: false, error: 'You already reviewed this product.' }
    }

    await prisma.review.create({
      data: {
        storeId: store.id,
        customerId: customer.id,
        productId,
        orderId: order.id,
        rating,
        comment: comment || null,
      },
    })

    revalidatePath(`/store/${store.slug}/account/reviews`)
    revalidatePath(`/store/${store.slug}/account`)
    revalidatePath(`/store/${store.slug}/product/${productId}`)

    return { ok: true }
  } catch (error) {
    console.error('createReview failed:', error)
    return { ok: false, error: 'Could not save the review. Please try again.' }
  }
}
