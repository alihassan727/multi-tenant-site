'use server'

import { prisma } from '../prisma'
import { salePrice } from '../sale/sale-price'
import { activeDiscount } from '../order/order-pricing'
import {
  calculateDeliveryCharge,
  freeDeliveryGap,
} from './calculate-delivery'

// Checkout preview: recomputes the subtotal and delivery charge from DB data.
// The client only sends product ids, quantities and the chosen method.
// The order creation repeats this calculation on the server, so a changed
// preview value can never change the real order.
// Returns { ok: true, subtotal, deliveryCharge, total, ... } or { ok: false }.
export async function previewDelivery(storeSlug, items, paymentMethod) {
  const store = await prisma.store.findUnique({
    where: { slug: String(storeSlug || '') },
    select: {
      id: true,
      deliverySettings: true,
    },
  })
  if (!store) return { ok: false }

  const method = paymentMethod === 'SAFEPAY' ? 'SAFEPAY' : 'COD'
  const settings = store.deliverySettings

  const rawItems = Array.isArray(items) ? items : []
  const productIds = [
    ...new Set(
      rawItems
        .map((item) => String((item && item.productId) || ''))
        .filter(Boolean)
    ),
  ]

  const products = productIds.length
    ? await prisma.product.findMany({
        where: { id: { in: productIds }, storeId: store.id, isActive: true },
        include: { sales: true },
      })
    : []
  const productMap = new Map(products.map((product) => [product.id, product]))

  let subtotal = 0
  const lines = []

  for (const item of rawItems) {
    const product = productMap.get(String((item && item.productId) || ''))
    if (!product) continue
    const quantity = Number(item.quantity)
    if (!Number.isInteger(quantity) || quantity < 1) continue

    const discount = activeDiscount(product)
    const unitPrice =
      discount > 0 ? salePrice(product.price, discount) : product.price
    subtotal += unitPrice * quantity
    lines.push({ product })
  }

  const deliveryCharge = calculateDeliveryCharge({
    deliverySettings: settings,
    lines,
    subtotal,
    paymentMethod: method,
  })

  const gap = freeDeliveryGap({
    deliverySettings: settings,
    subtotal,
    paymentMethod: method,
  })

  return {
    ok: true,
    paymentMethod: method,
    subtotal,
    deliveryCharge,
    total: subtotal + deliveryCharge,
    amountToFreeDelivery: gap,
    deliveryNote: (settings && settings.deliveryNote) || '',
  }
}
