'use server'

import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { ensureProfile } from '../auth/ensure-profile'
import { checkSlug } from './slug'

function isHttpUrl(value) {
  return /^https?:\/\/.+/i.test(value)
}

// Creates the store of the logged-in user.
// Returns { ok: true, slug } or { ok: false, error }.
export async function createStore(input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const name = String(input.name || '').trim()
  const slug = String(input.slug || '').trim().toLowerCase()
  const description = String(input.description || '').trim()
  const logoType = input.logoType === 'IMAGE' ? 'IMAGE' : 'TEXT'

  if (name.length < 2) return { ok: false, error: 'Store name is too short.' }
  if (name.length > 60) {
    return { ok: false, error: 'Store name must be 60 characters or fewer.' }
  }
  if (description.length > 300) {
    return { ok: false, error: 'Description must be 300 characters or fewer.' }
  }

  const slugError = checkSlug(slug)
  if (slugError) return { ok: false, error: slugError }

  // One store per user for now.
  const existingStore = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (existingStore) return { ok: false, error: 'You already have a store.' }

  const logoText = String(input.logoText || name).trim()
  const logoImageUrl = String(input.logoImageUrl || '').trim()

  if (logoType === 'TEXT' && !logoText) {
    return { ok: false, error: 'Please write the text for your logo.' }
  }
  if (logoType === 'IMAGE' && !isHttpUrl(logoImageUrl)) {
    return { ok: false, error: 'Please enter a valid image URL (it starts with http).' }
  }

  await ensureProfile(user)

  try {
    const store = await prisma.store.create({
      data: {
        name,
        slug,
        description: description || null,
        logoType,
        logoText: logoType === 'TEXT' ? logoText : null,
        logoFont: input.logoFont || 'system',
        logoColor:
          input.logoBackground === 'transparent'
            ? input.logoColor || '#16241f'
            : input.logoColor || '#ffffff',
        logoBackground: input.logoBackground || '#0d4a43',
        logoShape: input.logoShape || 'rounded',
        logoImageUrl: logoType === 'IMAGE' ? logoImageUrl : null,
        ownerId: user.id,
      },
    })

    return { ok: true, slug: store.slug }
  } catch (error) {
    // P2002 = unique field already used (slug or ownerId).
    if (error.code === 'P2002') {
      return { ok: false, error: 'This store address is already taken.' }
    }

    return { ok: false, error: 'Could not create the store. Please try again.' }
  }
}
