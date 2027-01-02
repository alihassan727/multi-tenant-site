import { cache } from 'react'
import { prisma } from '../prisma'
import { getCurrentCustomerUser } from './get-current-customer-user'

// Returns the Customer row for the logged-in storefront user in this store,
// or null. Used by the storefront top bar and the account page.
// It reads the customer cookie only, never the admin session.
// cache(): layout and page call it in the same request, so the lookup runs ONCE.
export const getCurrentCustomer = cache(async (storeId) => {
  const user = await getCurrentCustomerUser()
  if (!user || !storeId) return null

  return prisma.customer.findUnique({
    where: { storeId_authUserId: { storeId, authUserId: user.id } },
  })
})
