'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { getCurrentCustomer } from '../customer/get-current-customer'
import { expireOrderIfDue } from './expire-safepay-orders'

// Returns only the payment status of ONE order, for the return page poller.
// The page never marks an order paid; only the verified webhook does that.
export async function getOrderPaymentStatus(storeSlug, orderId, token) {
  const store = await prisma.store.findUnique({ where: { slug: String(storeSlug || '') } })
  if (!store) return { ok: false }

  const order = await prisma.order.findFirst({
    where: { id: String(orderId || ''), storeId: store.id },
    select: {
      id: true,
      customerId: true,
      trackingToken: true,
      status: true,
      paymentMethod: true,
      paymentStatus: true,
    },
  })
  if (!order) return { ok: false }

  // Same access rule as the order page.
  const user = await getCurrentUser()
  let allowed = false
  if (user && store.ownerId === user.id) {
    allowed = true
  } else if (order.customerId) {
    const customer = await getCurrentCustomer(store.id)
    if (customer && customer.id === order.customerId) allowed = true
  } else if (token && order.trackingToken && String(token) === order.trackingToken) {
    allowed = true
  }
  if (!allowed) return { ok: false }

  let paymentStatus = order.paymentStatus
  let status = order.status

  // Lazy expiry so the page updates even if the cron is late.
  if (
    order.paymentMethod === 'SAFEPAY' &&
    paymentStatus !== 'PAID' &&
    status !== 'CANCELLED'
  ) {
    const expiry = await expireOrderIfDue(store.id, order.id)
    if (expiry.cancelled) {
      paymentStatus = 'CANCELLED'
      status = 'CANCELLED'
      revalidatePath(`/store/${store.slug}/order/${order.id}`)
      revalidatePath('/dashboard/orders')
      revalidatePath(`/dashboard/orders/${order.id}`)
      revalidatePath('/dashboard')
    }
  }

  return {
    ok: true,
    paymentMethod: order.paymentMethod,
    paymentStatus,
    status,
  }
}
