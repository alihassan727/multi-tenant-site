import 'server-only'
import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { decryptSecret } from '../../lib/crypto/payment-secrets'
import { verifyWebhookSignature } from './verify-webhook'
import { sendSafepayReceiptEmail } from '../email/send-email'

// Processes one Safepay webhook for ONE store.
// Returns { ok, status } for the HTTP response. Never logs payloads or secrets.
export async function handleSafepayWebhook({ storeId, rawBody, signature }) {
  if (!storeId || typeof rawBody !== 'string' || rawBody.length === 0) {
    return { ok: false, status: 400 }
  }

  const settings = await prisma.storePaymentSettings.findUnique({ where: { storeId } })
  if (!settings || !settings.safepayWebhookSecretEnc) {
    return { ok: false, status: 404 }
  }

  let webhookSecret
  try {
    webhookSecret = decryptSecret(settings.safepayWebhookSecretEnc)
  } catch {
    return { ok: false, status: 500 }
  }

  if (!verifyWebhookSignature(rawBody, signature, webhookSecret)) {
    return { ok: false, status: 401 }
  }

  let event
  try {
    event = JSON.parse(rawBody)
  } catch {
    return { ok: false, status: 400 }
  }

  const type = event && event.type
  const data = event && event.data
  if (typeof type !== 'string' || !data || typeof data !== 'object') {
    return { ok: false, status: 400 }
  }

  // Other event types are accepted and ignored.
  if (type !== 'payment.succeeded' && type !== 'payment.failed') {
    return { ok: true, status: 200 }
  }

  const tracker = typeof data.tracker === 'string' ? data.tracker : ''
  if (!tracker) return { ok: true, status: 200 }

  // Tracker AND storeId together: another store's order is never touched.
  const order = await prisma.order.findFirst({
    where: { storeId, safepayTracker: tracker },
    select: {
      id: true,
      orderNumber: true,
      customerName: true,
      customerEmail: true,
      customerId: true,
      trackingToken: true,
      subtotal: true,
      deliveryCharge: true,
      status: true,
      total: true,
      paymentMethod: true,
      paymentStatus: true,
      items: { select: { name: true, price: true, quantity: true, variant: true } },
      store: { select: { slug: true, name: true } },
    },
  })
  if (!order || order.paymentMethod !== 'SAFEPAY') {
    return { ok: true, status: 200 }
  }

  if (type === 'payment.succeeded') {
    // Both values are whole paisa (Safepay's lowest unit), so compare as integers.
    const amountOk =
      Number.isSafeInteger(data.amount) &&
      Number.isSafeInteger(order.total) &&
      data.amount === order.total
    const currencyOk = data.currency === 'PKR'
    if (!amountOk || !currencyOk) {
      return { ok: false, status: 400 }
    }

    // A payment that arrives after the order was cancelled (window expired
    // or the store cancelled it) is marked PAID and flagged for manual
    // review/refund. The order stays CANCELLED. Stock is NOT re-deducted
    // automatically; the owner decides to refund or fulfil it manually.
    const latePayment = order.status === 'CANCELLED'
    let receiptDue = false

    try {
      receiptDue = await prisma.$transaction(async (tx) => {
        // Atomic guard: only one webhook can move the order to PAID.
        // A FAILED or CANCELLED order can still become PAID here.
        const updated = await tx.order.updateMany({
          where: { id: order.id, storeId, paymentStatus: { not: 'PAID' } },
          data: {
            paymentStatus: 'PAID',
            paidAt: new Date(),
            ...(latePayment ? { paidAfterExpiry: true } : {}),
          },
        })
        if (updated.count !== 1) return false

        if (latePayment) {
          await tx.orderTrackingEvent.create({
            data: {
              storeId,
              orderId: order.id,
              status: 'CANCELLED',
              note: 'Paid after expiry - needs manual review/refund',
            },
          })
          // Late payments need manual review: no receipt email.
          return false
        }

        // Paid order moves Pending -> Confirmed, same rule as the admin flow.
        if (order.status === 'PENDING') {
          const moved = await tx.order.updateMany({
            where: { id: order.id, storeId, status: 'PENDING' },
            data: { status: 'CONFIRMED' },
          })
          if (moved.count === 1) {
            await tx.orderTrackingEvent.create({
              data: {
                storeId,
                orderId: order.id,
                status: 'CONFIRMED',
                note: 'Payment received.',
              },
            })
          }
        }

        return true
      })
    } catch {
      return { ok: false, status: 500 }
    }

    // Receipt email only after a normal PAID webhook (never for failed,
    // unpaid, expired or late-payment orders). A failed email never fails
    // the webhook: the payment is already saved.
    if (receiptDue && order.customerEmail) {
      try {
        const mail = await sendSafepayReceiptEmail({
          storeName: order.store.name,
          storeSlug: order.store.slug,
          order,
        })
        if (mail && !mail.ok) {
          console.error('Safepay receipt email not sent:', mail.error)
        }
      } catch (error) {
        console.error(
          'Safepay receipt email failed:',
          error && error.message ? error.message : error
        )
      }
    }
  } else {
    // payment.failed: mark FAILED, but never touch PAID or CANCELLED.
    try {
      await prisma.order.updateMany({
        where: {
          id: order.id,
          storeId,
          paymentStatus: { in: ['PENDING', 'FAILED'] },
        },
        data: { paymentStatus: 'FAILED' },
      })
    } catch {
      return { ok: false, status: 500 }
    }
  }

  revalidatePath(`/store/${order.store.slug}/order/${order.id}`)
  revalidatePath(`/dashboard/orders/${order.id}`)
  return { ok: true, status: 200 }
}
