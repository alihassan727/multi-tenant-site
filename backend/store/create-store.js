'use server'

import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { ensureProfile } from '../auth/ensure-profile'
import { readStoreInput } from './store-input'
import { finishPendingUploads } from '../storage/pending-uploads'

// Creates the store of the logged-in user.
// Returns { ok: true, slug } or { ok: false, error }.
export async function createStore(input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  // Same rules as the browser form (shared Zod schema).
  const result = readStoreInput(input)
  if (result.error) return { ok: false, error: result.error }

  const { name, slug, description, logo } = result.data

  // One store per user for now.
  const existingStore = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (existingStore) return { ok: false, error: 'You already have a store.' }

  await ensureProfile(user)

  try {
    const store = await prisma.store.create({
      data: {
        name,
        slug,
        description: description || null,
        logoType: logo.logoType,
        // Empty logo text shows the store name on screen (StoreLogo handles it).
        logoText: logo.logoType === 'TEXT' ? logo.logoText || null : null,
        logoFont: logo.logoFont,
        logoColor: logo.logoColor,
        logoBackground: logo.logoBackground,
        logoShape: logo.logoShape,
        logoImageUrl: logo.logoType === 'IMAGE' ? logo.logoImageUrl : null,
        ownerId: user.id,
      },
    })

    // Move the pending logo into the store folder and clean up leftovers.
    await finishPendingUploads(
      user.id,
      store,
      logo.logoType === 'IMAGE' ? logo.logoImageUrl : null
    )

    return { ok: true, slug: store.slug }
  } catch (error) {
    // P2002 = unique field already used. slug and ownerId are both unique,
    // so read which field collided from error.meta.target (the DB column name).
    if (error.code === 'P2002') {
      const target = Array.isArray(error.meta?.target)
        ? error.meta.target.map(String)
        : [String(error.meta?.target || '')]

      if (target.some((field) => /owner_?id/i.test(field))) {
        return { ok: false, error: 'You already have a store.' }
      }
      if (target.some((field) => /slug/i.test(field))) {
        return { ok: false, error: 'This store address is already taken.' }
      }
    }

    return { ok: false, error: 'Could not create the store. Please try again.' }
  }
}
