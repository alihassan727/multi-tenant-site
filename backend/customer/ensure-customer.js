'use server'

import { prisma } from '../prisma'
import { getCurrentCustomerUser } from './get-current-customer-user'

// Make sure the logged-in storefront user has a Customer row for this store.
// Creates it on first use (signup or first login). Returns the Customer.
// Reads the customer cookie only, so an admin login is never used here.
// The email always comes from the verified Supabase user, never from the client.
export async function ensureCustomer(storeId, fullName) {
  const user = await getCurrentCustomerUser()
  if (!user) return null

  const name =
    String(fullName || '').trim() ||
    (user.user_metadata && user.user_metadata.full_name) ||
    user.email.split('@')[0]

  const mail = String(user.email || '').trim()

  try {
    return await prisma.customer.upsert({
      where: { storeId_authUserId: { storeId, authUserId: user.id } },
      update: { fullName: name, email: mail },
      create: {
        storeId,
        authUserId: user.id,
        fullName: name,
        email: mail,
      },
    })
  } catch (error) {
    // Unique email in this store: try to find the existing row.
    console.error('ensureCustomer failed:', error)
    return prisma.customer.findUnique({
      where: { storeId_authUserId: { storeId, authUserId: user.id } },
    })
  }
}