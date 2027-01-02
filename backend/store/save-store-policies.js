'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'

const MAX_POLICY_LENGTH = 20000

// Saves the policies of the logged-in owner's store. Text is stored as typed
// and always shown as plain text on the storefront (never as HTML).
// Returns { ok: true } or { ok: false, error }.
export async function saveStorePolicies(input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const fields = [
    ['refundPolicy', 'Refund policy'],
    ['shippingPolicy', 'Shipping policy'],
    ['privacyPolicy', 'Privacy policy'],
    ['termsPolicy', 'Terms and conditions'],
  ]

  const data = {}
  for (const [key, label] of fields) {
    const text = String((input && input[key]) || '').trim()
    if (text.length > MAX_POLICY_LENGTH) {
      return {
        ok: false,
        error: `${label} must be ${MAX_POLICY_LENGTH} characters or fewer.`,
      }
    }
    data[key] = text || null
  }

  const store = await prisma.store.findUnique({ where: { ownerId: user.id } })
  if (!store) return { ok: false, error: 'Store not found.' }

  try {
    await prisma.storePolicies.upsert({
      where: { storeId: store.id },
      create: { storeId: store.id, ...data },
      update: data,
    })
  } catch {
    return { ok: false, error: 'Could not save policies. Please try again.' }
  }

  revalidatePath('/dashboard/policies')
  revalidatePath(`/store/${store.slug}`, 'layout')
  revalidatePath(`/store/${store.slug}/policies/[type]`, 'page')
  return { ok: true }
}
