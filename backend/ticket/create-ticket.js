'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentCustomer } from '../customer/get-current-customer'
import { rateLimit, clientIp } from '../rate-limit'

// Creates one support ticket for the logged-in customer.
// orderId is optional, but must be one of this customer's orders.
// Returns { ok: true } or { ok: false, error }.
export async function createTicket(storeSlug, payload) {
  try {
    const rl = rateLimit(`ticket:${clientIp()}`, 5, 60 * 1000)
    if (!rl.ok) return { ok: false, error: 'Too many requests. Please try again later.' }

    const store = await prisma.store.findUnique({ where: { slug: storeSlug } })
    if (!store) return { ok: false, error: 'Store not found.' }

    const customer = await getCurrentCustomer(store.id)
    if (!customer) return { ok: false, error: 'Please login to send a ticket.' }

    const subject = String((payload && payload.subject) || '').trim()
    const message = String((payload && payload.message) || '').trim()
    const rawOrderId = String((payload && payload.orderId) || '').trim()

    if (subject.length < 3) return { ok: false, error: 'Please write a subject.' }
    if (subject.length > 120) {
      return { ok: false, error: 'Subject is too long. Use 120 characters or less.' }
    }
    if (message.length < 10) {
      return { ok: false, error: 'Please describe your problem in a few words.' }
    }
    if (message.length > 1000) {
      return { ok: false, error: 'Message is too long. Use 1000 characters or less.' }
    }

    let orderId = null
    if (rawOrderId) {
      const order = await prisma.order.findFirst({
        where: { id: rawOrderId, storeId: store.id, customerId: customer.id },
        select: { id: true },
      })
      if (!order) return { ok: false, error: 'Order not found.' }
      orderId = order.id
    }

    await prisma.ticket.create({
      data: {
        storeId: store.id,
        customerId: customer.id,
        orderId,
        subject,
        message,
      },
    })

    revalidatePath(`/store/${store.slug}/account/tickets`)
    revalidatePath(`/store/${store.slug}/account`)

    return { ok: true }
  } catch (error) {
    console.error('createTicket failed:', error)
    return { ok: false, error: 'Could not send the ticket. Please try again.' }
  }
}
