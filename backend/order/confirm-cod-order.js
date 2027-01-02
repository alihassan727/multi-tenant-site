'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { rateLimit, clientIp } from '../rate-limit'
import { expireCodOrderIfDue } from './expire-cod-orders'

// Confirms ONE COD order from the secret link in the confirmation email.
// Moves the order PENDING -> CONFIRMED (the admin panel shows Confirmed).
// Returns { ok: true, alreadyConfirmed?, orderId, trackingToken? } or
// { ok: false, error }.
export async function confirmCodOrder(storeSlug, token) {
  try {
    const rl = rateLimit(`cod-confirm:${clientIp()}`, 20, 60 * 1000)
    if (!rl.ok) return { ok: false, error: 'Too many requests. Please try again later.' }

    const slug = String(storeSlug || '').trim()
    const rawToken = String(token || '').trim()
    if (!slug || rawToken.length < 16) {
      return { ok: false, error: 'This confirmation link is not valid.' }
    }

    const store = await prisma.store.findUnique({ where: { slug } })
    if (!store) return { ok: false, error: 'Store not found.' }

    // Token AND storeId together: another store's order is never touched.
    const order = await prisma.order.findFirst({
      where: { storeId: store.id, confirmToken: rawToken },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentMethod: true,
        customerId: true,
        trackingToken: true,
      },
    })
    if (!order || order.paymentMethod !== 'COD') {
      return { ok: false, error: 'This confirmation link is not valid.' }
    }

    const guestTrackingToken =
      !order.customerId && order.trackingToken ? order.trackingToken : ''

    // A second click on the link is harmless.
    if (order.status === 'CONFIRMED') {
      return {
        ok: true,
        alreadyConfirmed: true,
        orderId: order.id,
        trackingToken: guestTrackingToken,
      }
    }
    if (order.status !== 'PENDING') {
      return { ok: false, error: 'This order can no longer be confirmed.' }
    }

    // Lazy expiry: cancel the order if its 24 hour window already passed.
    const expiry = await expireCodOrderIfDue(store.id, order.id)
    if (expiry.expired) {
      if (expiry.cancelled) {
        revalidatePath(`/store/${store.slug}/order/${order.id}`)
        revalidatePath(`/dashboard/orders/${order.id}`)
        revalidatePath('/dashboard/orders')
        revalidatePath('/dashboard')
        revalidatePath('/dashboard/inventory')
      }
      return {
        ok: false,
        error: 'The 24 hour confirmation window has expired. This order was cancelled.',
      }
    }

    try {
      await prisma.$transaction(async (tx) => {
        // Atomic guard: one confirm wins, a cancel or a second click loses.
        const updated = await tx.order.updateMany({
          where: {
            id: order.id,
            storeId: store.id,
            status: 'PENDING',
            paymentMethod: 'COD',
          },
          data: { status: 'CONFIRMED' },
        })
        if (updated.count !== 1) throw new Error('ALREADY_CHANGED')

        await tx.orderTrackingEvent.create({
          data: {
            storeId: store.id,
            orderId: order.id,
            status: 'CONFIRMED',
            note: 'Order confirmed by customer',
            happenedAt: new Date(),
          },
        })
      })
    } catch (error) {
      if (String(error && error.message) === 'ALREADY_CHANGED') {
        const fresh = await prisma.order.findFirst({
          where: { id: order.id, storeId: store.id },
          select: { status: true },
        })
        if (fresh && fresh.status === 'CONFIRMED') {
          return {
            ok: true,
            alreadyConfirmed: true,
            orderId: order.id,
            trackingToken: guestTrackingToken,
          }
        }
        return { ok: false, error: 'This order can no longer be confirmed.' }
      }
      throw error
    }

    revalidatePath(`/store/${store.slug}/order/${order.id}`)
    revalidatePath(`/store/${store.slug}/confirm/${rawToken}`)
    revalidatePath(`/store/${store.slug}/account/tracking`)
    revalidatePath(`/store/${store.slug}/account/orders`)
    revalidatePath('/dashboard/orders')
    revalidatePath(`/dashboard/orders/${order.id}`)
    revalidatePath('/dashboard')

    return {
      ok: true,
      orderId: order.id,
      trackingToken: guestTrackingToken,
    }
  } catch (error) {
    console.error('confirmCodOrder failed:', error)
    return { ok: false, error: 'Could not confirm the order. Please try again.' }
  }
}
