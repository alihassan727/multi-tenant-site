'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { isOwnBucketImage } from '../storage/image-url'
import { LOGO_FONTS } from './store-input'

// Saves the store details from the settings page.
// Returns { ok: true } or { ok: false, error }.
// The slug is NOT changed here: old links would break.
export async function updateStore(input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const name = String(input.name || '').trim()
  const description = String(input.description || '').trim()
  const logoType = input.logoType === 'IMAGE' ? 'IMAGE' : 'TEXT'
  const logoImageUrl = String(input.logoImageUrl || '').trim()

  if (name.length < 2) return { ok: false, error: 'Store name is too short.' }
  if (name.length > 60) {
    return { ok: false, error: 'Store name must be 60 characters or fewer.' }
  }
  if (description.length > 300) {
    return { ok: false, error: 'Description must be 300 characters or fewer.' }
  }
  if (logoType === 'IMAGE' && !isOwnBucketImage(logoImageUrl)) {
    return { ok: false, error: 'Please enter a valid image URL (it starts with http).' }
  }

  // The store is found by ownerId, so a user can only edit their own store.
  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  const logoText = String(input.logoText || name).trim()
  const hasBackground =
    Boolean(input.logoBackground) && input.logoBackground !== 'transparent'

  try {
    await prisma.store.update({
      where: { id: store.id },
      data: {
        name,
        description: description || null,
        logoType,
        logoText: logoType === 'TEXT' ? logoText : null,
        logoFont: LOGO_FONTS.includes(input.logoFont) ? input.logoFont : 'system',
        logoColor:
          input.logoColor || (hasBackground ? '#ffffff' : '#16241f'),
        logoBackground: input.logoBackground || '#0d4a43',
        logoShape: input.logoShape || 'rounded',
        logoImageUrl: logoType === 'IMAGE' ? logoImageUrl : null,
      },
    })
  } catch {
    return { ok: false, error: 'Could not save. Please try again.' }
  }

  // Refresh the pages that show these details.
  revalidatePath('/dashboard')
  revalidatePath('/dashboard/settings')
  revalidatePath(`/store/${store.slug}`)

  return { ok: true }
}
