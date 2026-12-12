import { prisma } from '../prisma'

// Lists the support tickets of ONE customer in ONE store, newest first.
export async function getCustomerTickets(storeId, customerId) {
  if (!storeId || !customerId) return []

  return prisma.ticket.findMany({
    where: { storeId, customerId },
    orderBy: { createdAt: 'desc' },
    include: {
      order: { select: { id: true, orderNumber: true } },
    },
  })
}
