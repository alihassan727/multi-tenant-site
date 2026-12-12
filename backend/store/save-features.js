'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'

const MAX_FEATURES = 8

// Checks and cleans the feature rows from the editor.
// Returns { error } or { data }.
function readFeatures(input) {
  if (!Array.isArray(input)) return { error: 'Nothing to save.' }
  if (input.length > MAX_FEATURES) {
    return { error: `You can add up to ${MAX_FEATURES} features.` }
  }

  const data = []

  for (const row of input) {
    const title = String((row && row.title) || '').trim()
    const text = String((row && row.text) || '').trim()

    // A row with no title is a blank row the admin never filled: skip it.
    if (!title) continue

    if (title.length < 2) return { error: 'Each feature needs a short title.' }
    if (title.length > 40) {
      return { error: 'A feature title must be 40 characters or fewer.' }
    }
    if (text.length > 120) {
      return { error: 'A feature text must be 120 characters or fewer.' }
    }

    data.push({ title, text: text || null })
  }

  return { data }
}

// Replaces the whole feature list of the owner's store.
// The list is small, so delete and add again keeps it simple.
// Returns { ok: true } or { ok: false, error }.
export async function saveFeatures(input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const { error, data } = readFeatures(input)
  if (error) return { ok: false, error }

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  try {
    await prisma.$transaction([
      prisma.storeFeature.deleteMany({ where: { storeId: store.id } }),
      prisma.storeFeature.createMany({
        data: data.map((feature, index) => ({
          storeId: store.id,
          title: feature.title,
          text: feature.text,
          position: index,
        })),
      }),
    ])
  } catch (err) {
    console.error('saveFeatures failed:', err)
    return { ok: false, error: 'Could not save the features. Please try again.' }
  }

  revalidatePath('/dashboard/customize')
  revalidatePath(`/store/${store.slug}`)

  return { ok: true }
}
