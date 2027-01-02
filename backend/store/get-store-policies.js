import { prisma } from '../prisma'

// Default policies when a store has not saved any text yet.
export const EMPTY_STORE_POLICIES = {
  refundPolicy: '',
  shippingPolicy: '',
  privacyPolicy: '',
  termsPolicy: '',
}

// Policies of ONE store.
export async function getStorePolicies(storeId) {
  const policies = await prisma.storePolicies.findUnique({ where: { storeId } })
  if (!policies) return { ...EMPTY_STORE_POLICIES }

  return {
    refundPolicy: policies.refundPolicy || '',
    shippingPolicy: policies.shippingPolicy || '',
    privacyPolicy: policies.privacyPolicy || '',
    termsPolicy: policies.termsPolicy || '',
  }
}
