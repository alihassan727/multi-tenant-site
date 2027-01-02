'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { getCurrentCustomer } from '../customer/get-current-customer'
import { rateLimit, clientIp } from '../rate-limit'
import { decryptSecret } from '../../lib/crypto/payment-secrets'
import {
  createPaymentSession,
  createPassportToken,
  buildCheckoutUrl,
} from './safepay'
import { expireOrderIfDue } from './expire-safepay-orders'
import { storeUrl } from '../store/store-url'

// Creates (or reuses) the Safepay tracker for an order and returns the
// hosted checkout URL. The amount always comes from the order in the DB.
// Returns { ok: true, checkoutUrl } or { ok: false, error }.
export async function startSafepayCheckout(storeSlug, orderId, token) {
  const rl = rateLimit(`safepay-start:${clientIp()}`, 20, 60 * 1000)
  if (!rl.ok) return { ok: false, error: 'Too many requests. Please try again later.' }

  const store = await prisma.store.findUnique({ where: { slug: String(storeSlug || '') } })
  if (!store) return { ok: false, error: 'Store not found.' }

  const order = await prisma.order.findFirst({
    where: { id: String(orderId || ''), storeId: store.id },
  })
  if (!order) return { ok: false, error: 'Order not found.' }

  // Access: store owner, the buying customer, or a guest with the token.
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
  if (!allowed) return { ok: false, error: 'You cannot pay for this order.' }

  // Lazy expiry: refuse "Pay now" and cancel the order when its 15 minute
  // window has passed, even if the cron has not run yet.
  const expiry = await expireOrderIfDue(store.id, order.id)
  if (expiry.expired) {
    if (expiry.cancelled) {
      revalidatePath(`/store/${store.slug}/order/${order.id}`)
      revalidatePath('/dashboard/orders')
      revalidatePath(`/dashboard/orders/${order.id}`)
      revalidatePath('/dashboard')
    }
    return {
      ok: false,
      error: 'The 15 minute payment window has expired. Please place a new order.',
    }
  }

  if (order.paymentMethod !== 'SAFEPAY') {
    return { ok: false, error: 'This order is not an online payment order.' }
  }
  if (order.paymentStatus === 'PAID') {
    return { ok: false, error: 'This order is already paid.' }
  }
  if (order.status === 'CANCELLED') {
    return { ok: false, error: 'This order is cancelled.' }
  }
  // Amount is whole paisa in the DB.
  if (!Number.isSafeInteger(order.total) || order.total <= 0) {
    return { ok: false, error: 'Invalid order amount.' }
  }

  const settings = await prisma.storePaymentSettings.findUnique({
    where: { storeId: store.id },
  })
  if (
    !settings ||
    !settings.safepayEnabled ||
    !settings.safepayPublicKey ||
    !settings.safepaySecretKeyEnc
  ) {
    return { ok: false, error: 'Online payment is not available for this store.' }
  }

  let secretKey
  try {
    secretKey = decryptSecret(settings.safepaySecretKeyEnc)
  } catch {
    return { ok: false, error: 'Online payment is not set up correctly.' }
  }

  const mode = settings.safepayMode

  // Reuse the tracker on retry, so an older webhook still finds this order.
  let tracker = order.safepayTracker
  if (!tracker) {
    const session = await createPaymentSession({
      mode,
      secretKey,
      publicKey: settings.safepayPublicKey,
      amount: order.total,
      orderId: order.id,
    })
    if (!session.ok) return { ok: false, error: session.error }

    // Save only if no other request saved a tracker first.
    await prisma.order.updateMany({
      where: { id: order.id, storeId: store.id, safepayTracker: null },
      data: { safepayTracker: session.tracker },
    })
    const saved = await prisma.order.findFirst({
      where: { id: order.id, storeId: store.id },
      select: { safepayTracker: true },
    })
    tracker = (saved && saved.safepayTracker) || session.tracker
  }

  const passport = await createPassportToken({ mode, secretKey })
  if (!passport.ok) return { ok: false, error: passport.error }

  const orderPath = `/store/${store.slug}/order/${order.id}`
  const guestParams = new URLSearchParams()
  if (!order.customerId && order.trackingToken) {
    guestParams.set('token', order.trackingToken)
  }
  const guestQuery = guestParams.toString()
  const redirectUrl = storeUrl(store.slug, guestQuery ? `${orderPath}?${guestQuery}` : orderPath)

  const cancelParams = new URLSearchParams(guestParams)
  cancelParams.set('payment', 'cancelled')
  const cancelUrl = storeUrl(store.slug, `${orderPath}?${cancelParams.toString()}`)

  const checkoutUrl = buildCheckoutUrl({
    mode,
    tracker,
    tbt: passport.token,
    redirectUrl,
    cancelUrl,
  })

  return { ok: true, checkoutUrl }
}
