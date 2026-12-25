import { cache } from 'react'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'

// Returns the Customer row for the logged-in user in this store, or null.
// Used by the storefront top bar and the account page.
// cache(): layout and page call it in the same request, so the lookup runs ONCE.
export const getCurrentCustomer = cache(async (storeId) => {
  const user = await getCurrentUser()
  if (!user || !storeId) return null

  return prisma.customer.findUnique({
    where: { storeId_authUserId: { storeId, authUserId: user.id } },
  })
})
