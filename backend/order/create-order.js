'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { getCurrentCustomer } from '../customer/get-current-customer'

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

// Creates an order for one store from the cart items.
// items: [{ productId, quantity, options: { [name]: value } }]
// customer: { fullName, phone, email, address, note }
// Returns { ok: true, orderId, orderNumber } or { ok: false, error }.
export async function createOrder(storeSlug, payload) {
  try {
    const store = await prisma.store.findUnique({ where: { slug: storeSlug } })
    if (!store) return { ok: false, error: 'Store not found.' }

    const items = Array.isArray(payload && payload.items) ? payload.items : []
    if (items.length === 0) return { ok: false, error: 'Your cart is empty.' }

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

    // Load products and validate stock in one query.
    const productIds = items.map((item) => item.productId)
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, storeId: store.id },
      include: { options: { include: { values: true } } },
    })

    const productMap = new Map(products.map((product) => [product.id, product]))

    // Build order lines with snapshot data.
    const lines = []
    let subtotal = 0
    for (const item of items) {
      const product = productMap.get(item.productId)
      if (!product || !product.isActive) {
        return { ok: false, error: 'A product in your cart is no longer available.' }
      }

      const quantity = Number(item.quantity)
      if (!Number.isInteger(quantity) || quantity < 1) {
        return { ok: false, error: 'Invalid quantity.' }
      }
      if (quantity > product.stock) {
        return {
          ok: false,
          error: `${product.name} has only ${product.stock} left in stock.`,
        }
      }

      const options = item.options || {}
      const variantParts = Object.keys(options)
        .sort()
        .map((name) => `${name}: ${options[name]}`)
      const variant = variantParts.length ? variantParts.join(' · ') : null

      const lineTotal = product.price * quantity
      subtotal += lineTotal

      lines.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        variant,
      })
    }

    const total = subtotal

    // Create order + items + stock changes in one transaction.
    const order = await prisma.$transaction(async (tx) => {
      // Next order number for this store.
      const last = await tx.order.findFirst({
        where: { storeId: store.id },
        orderBy: { orderNumber: 'desc' },
        select: { orderNumber: true },
      })
      const nextNumber = (last && last.orderNumber ? last.orderNumber : 0) + 1

      const created = await tx.order.create({
        data: {
          storeId: store.id,
          customerId,
          orderNumber: nextNumber,
          customerName: fullName,
          customerPhone: phone,
          customerEmail: email || null,
          address,
          note: note || null,
          subtotal,
          total,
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

      // Decrement stock and write SALE moves.
      for (const line of lines) {
        const product = productMap.get(line.productId)
        const newStock = product.stock - line.quantity
        await tx.product.update({
          where: { id: line.productId },
          data: { stock: newStock },
        })
        await tx.stockMove.create({
          data: {
            storeId: store.id,
            productId: line.productId,
            type: 'SALE',
            change: -line.quantity,
            stockAfter: newStock,
            note: `Order #${nextNumber}`,
          },
        })
      }

      return created
    })

    revalidatePath('/dashboard/orders')
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/inventory')

    return { ok: true, orderId: order.id, orderNumber: order.orderNumber }
  } catch (error) {
    console.error('createOrder failed:', error)
    return { ok: false, error: 'Could not place the order. Please try again.' }
  }
}