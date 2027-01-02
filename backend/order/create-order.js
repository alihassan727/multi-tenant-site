'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { getCurrentCustomer } from '../customer/get-current-customer'
import { rateLimit, clientIp } from '../rate-limit'
import { salePrice } from '../sale/sale-price'
import { activeDiscount } from './order-pricing'
import { calculateDeliveryCharge } from '../delivery/calculate-delivery'
import { PAYMENT_WINDOW_MS } from '../payment/expire-safepay-orders'
import { COD_CONFIRM_WINDOW_MS } from './expire-cod-orders'
import { sendCodConfirmationEmail } from '../email/send-email'
import crypto from 'crypto'

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

// Creates an order for one store from the cart items.
// items: [{ productId, quantity, options: { [name]: value } }]
// customer: { fullName, phone, email, address, note }
// Returns { ok: true, orderId, orderNumber, trackingToken? } or { ok: false, error }.
export async function createOrder(storeSlug, payload) {
  try {
    const rl = rateLimit(`order:${clientIp()}`, 10, 60 * 1000)
    if (!rl.ok) return { ok: false, error: 'Too many requests. Please try again later.' }

    const store = await prisma.store.findUnique({
      where: { slug: storeSlug },
      include: { paymentSettings: true, deliverySettings: true },
    })
    if (!store) return { ok: false, error: 'Store not found.' }

    const items = Array.isArray(payload && payload.items) ? payload.items : []
    if (items.length === 0) return { ok: false, error: 'Your cart is empty.' }

    // Payment method must be one the store has enabled.
    const paymentMethod = payload && payload.paymentMethod === 'SAFEPAY' ? 'SAFEPAY' : 'COD'
    const paymentSettings = store.paymentSettings
    if (paymentMethod === 'COD') {
      if (paymentSettings && !paymentSettings.codEnabled) {
        return { ok: false, error: 'Cash on delivery is not available for this store.' }
      }
    } else {
      const safepayReady = Boolean(
        paymentSettings &&
          paymentSettings.safepayEnabled &&
          paymentSettings.safepayPublicKey &&
          paymentSettings.safepaySecretKeyEnc &&
          paymentSettings.safepayWebhookSecretEnc
      )
      if (!safepayReady) {
        return { ok: false, error: 'Online payment is not available for this store.' }
      }
    }

    const fullName = String((payload.customer && payload.customer.fullName) || '').trim()
    const phone = String((payload.customer && payload.customer.phone) || '').trim()
    const email = String((payload.customer && payload.customer.email) || '').trim()
    const address = String((payload.customer && payload.customer.address) || '').trim()
    const note = String((payload.customer && payload.customer.note) || '').trim()

    if (fullName.length < 2) return { ok: false, error: 'Please enter your name.' }
    if (phone.length < 5) return { ok: false, error: 'Please enter your phone number.' }
    if (address.length < 5) return { ok: false, error: 'Please enter your address.' }

    // Resolve logged-in customer (optional).
    const user = await getCurrentUser()
    let customerId = null
    if (user) {
      const customer = await getCurrentCustomer(store.id)
      if (customer) customerId = customer.id
    }

    // Validate quantity per line first.
    for (const item of items) {
      const quantity = Number(item.quantity)
      if (!Number.isInteger(quantity) || quantity < 1) {
        return { ok: false, error: 'Invalid quantity.' }
      }
    }

    // Load products and validate stock in one query.
    const productIds = [...new Set(items.map((item) => item.productId))]
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, storeId: store.id },
      include: { options: { include: { values: true } }, sales: true },
    })

    const productMap = new Map(products.map((product) => [product.id, product]))

    // Build order lines with snapshot data.
    const lines = []
    let subtotal = 0
    // Total quantity per product (for stock check + decrement).
    const qtyByProduct = new Map()

    for (const item of items) {
      const product = productMap.get(item.productId)
      if (!product || !product.isActive) {
        return { ok: false, error: 'A product in your cart is no longer available.' }
      }

      const quantity = Number(item.quantity)

      // Validate client options against the real product options in the DB.
      const provided = item.options || {}
      const optionMap = new Map(
        product.options.map((option) => [option.name.toLowerCase(), option])
      )
      for (const name of Object.keys(provided)) {
        const realOption = optionMap.get(String(name).toLowerCase())
        if (!realOption) {
          return { ok: false, error: `${product.name}: invalid option.` }
        }
        const value = String(provided[name])
        if (!realOption.values.some((v) => v.label === value)) {
          return { ok: false, error: `${product.name}: invalid option value.` }
        }
      }

      const options = provided
      const variantParts = Object.keys(options)
        .sort()
        .map((name) => `${name}: ${options[name]}`)
      const variant = variantParts.length ? variantParts.join(' · ') : null

      const discount = activeDiscount(product)
      const unitPrice = discount > 0 ? salePrice(product.price, discount) : product.price
      const lineTotal = unitPrice * quantity
      subtotal += lineTotal

      lines.push({
        productId: product.id,
        name: product.name,
        price: unitPrice,
        quantity,
        variant,
      })

      qtyByProduct.set(product.id, (qtyByProduct.get(product.id) || 0) + quantity)
    }

    // Early stock check (friendly message); the transaction re-checks atomically.
    for (const [productId, qty] of qtyByProduct.entries()) {
      const product = productMap.get(productId)
      if (qty > product.stock) {
        return {
          ok: false,
          error: `${product.name} has only ${product.stock} left in stock.`,
        }
      }
    }

    // Delivery is always recomputed here from DB data, never taken from the
    // client. total includes it, so Safepay charges the same amount and the
    // webhook amount check keeps working.
    const deliveryCharge = calculateDeliveryCharge({
      deliverySettings: store.deliverySettings,
      lines: lines.map((line) => ({ product: productMap.get(line.productId) })),
      subtotal,
      paymentMethod,
    })
    const total = subtotal + deliveryCharge

    const trackingToken = customerId ? null : crypto.randomUUID()

    // COD orders get a secret confirmation link, valid for 24 hours.
    // Safepay orders are confirmed by the payment itself (no link).
    const confirmToken =
      paymentMethod === 'COD' ? crypto.randomBytes(24).toString('hex') : null

    // Create order + items + stock changes in one transaction, with retry on
    // orderNumber collision (P2002).
    let order = null
    let lastError = null
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        order = await prisma.$transaction(async (tx) => {
          // Next order number for this store.
          const last = await tx.order.findFirst({
            where: { storeId: store.id },
            orderBy: { orderNumber: 'desc' },
            select: { orderNumber: true },
          })
          const nextNumber = (last && last.orderNumber ? last.orderNumber : 0) + 1
          const createdAt = new Date()

          const created = await tx.order.create({
            data: {
              storeId: store.id,
              customerId,
              trackingToken,
              orderNumber: nextNumber,
              customerName: fullName,
              customerPhone: phone,
              customerEmail: email || null,
              address,
              note: note || null,
              subtotal,
              deliveryCharge,
              total,
              createdAt,
              paymentMethod,
              paymentStatus: 'PENDING',
              // Safepay orders must be paid in 15 minutes from createdAt.
              // COD orders have no payment window.
              paymentExpiresAt:
                paymentMethod === 'SAFEPAY'
                  ? new Date(createdAt.getTime() + PAYMENT_WINDOW_MS)
                  : null,
              confirmToken,
              confirmExpiresAt:
                paymentMethod === 'COD'
                  ? new Date(createdAt.getTime() + COD_CONFIRM_WINDOW_MS)
                  : null,
              items: {
                create: lines.map((line) => ({
                  productId: line.productId,
                  name: line.name,
                  price: line.price,
                  quantity: line.quantity,
                  variant: line.variant,
                })),
              },
            },
          })

          // First timeline entry: the order is in.
          await tx.orderTrackingEvent.create({
            data: {
              storeId: store.id,
              orderId: created.id,
              status: 'PENDING',
              note: 'Your order has been placed.',
            },
          })

          // Decrement stock atomically, then write all history lines at once.
          const moves = []
          for (const [productId, qty] of qtyByProduct.entries()) {
            const result = await tx.product.updateMany({
              where: { id: productId, stock: { gte: qty } },
              data: { stock: { decrement: qty } },
            })
            if (result.count !== 1) {
              throw new Error(`INSUFFICIENT_STOCK:${productId}`)
            }
            const product = productMap.get(productId)
            moves.push({
              storeId: store.id,
              productId,
              type: 'SALE',
              change: -qty,
              stockAfter: product.stock - qty,
              note: `Order #${nextNumber}`,
            })
          }

          if (moves.length > 0) {
            await tx.stockMove.createMany({ data: moves })
          }

          return created
        })
        break
      } catch (error) {
        if (
          error &&
          error.code === 'P2002' &&
          Array.isArray(error.meta && error.meta.target) &&
          error.meta.target.includes('orderNumber')
        ) {
          lastError = error
          continue
        }
        if (error && String(error.message || '').startsWith('INSUFFICIENT_STOCK:')) {
          const pid = String(error.message).split(':')[1]
          const product = productMap.get(pid)
          return {
            ok: false,
            error: `${product ? product.name : 'A product'} is no longer in stock.`,
          }
        }
        throw error
      }
    }

    if (!order) {
      console.error('createOrder failed:', lastError)
      return { ok: false, error: 'Could not place the order. Please try again.' }
    }

    revalidatePath('/dashboard/orders')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/inventory')

    // COD: email the customer the Confirm Order link. A failed email never
    // fails the order: the order page still shows the order.
    if (paymentMethod === 'COD' && email && confirmToken) {
      try {
        const mail = await sendCodConfirmationEmail({
          storeName: store.name,
          storeSlug: store.slug,
          order: {
            id: order.id,
            orderNumber: order.orderNumber,
            customerName: fullName,
            customerEmail: email,
            subtotal,
            deliveryCharge,
            total,
            items: lines,
          },
          confirmToken,
          expiresAt: order.confirmExpiresAt,
        })
        if (mail && !mail.ok) {
          console.error('COD confirmation email not sent:', mail.error)
        }
      } catch (error) {
        console.error(
          'COD confirmation email failed:',
          error && error.message ? error.message : error
        )
      }
    }

    const result = {
      ok: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
      paymentMethod: order.paymentMethod,
    }
    if (trackingToken) result.trackingToken = trackingToken
    return result
  } catch (error) {
    console.error('createOrder failed:', error)
    return { ok: false, error: 'Could not place the order. Please try again.' }
  }
}