import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { prisma } from '../prisma'
import { imagePath } from './delete-image'

// Before a store exists, the logo upload goes to pending/<userId>/.
// After the store is created: move the chosen logo to <storeId>/ and
// delete leftover pending files, so the bucket does not fill up.
const BUCKET = 'product-images'

function storage() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) return null
  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

// Returns the final logo URL. Never throws: the store is already created.
export async function finishPendingUploads(userId, store, logoImageUrl) {
  const url = String(logoImageUrl || '').trim()
  if (!userId || !store || !store.id) return url || null

  let finalUrl = url || null
  let moved = false
  const pending = `pending/${userId}`
  const pendingPrefix = `${pending}/`

  try {
    const client = storage()
    if (!client) return finalUrl

    const { data: files, error } = await client.storage.from(BUCKET).list(pending)
    if (error || !Array.isArray(files) || files.length === 0) return finalUrl

    const logoPath = url ? imagePath(url) : null
    const logoName =
      logoPath && logoPath.startsWith(pendingPrefix)
        ? logoPath.slice(pendingPrefix.length)
        : null

    // Move the chosen logo into the store's own folder.
    if (logoName) {
      const newPath = `${store.id}/${logoName}`
      const { error: moveError } = await client.storage
        .from(BUCKET)
        .move(`${pending}/${logoName}`, newPath)

      if (!moveError) {
        const { data } = client.storage.from(BUCKET).getPublicUrl(newPath)
        finalUrl = data.publicUrl
        moved = true
        // Keep the saved logo URL in step with the new location.
        await prisma.store.update({
          where: { id: store.id },
          data: { logoImageUrl: finalUrl },
        })
      }
    }

    // Delete leftover pending files. If the logo move failed, keep the logo.
    const toRemove = files
      .map((file) => file.name)
      .filter((name) => !(logoName && name === logoName && !moved))
      .map((name) => `${pending}/${name}`)

    if (toRemove.length > 0) {
      await client.storage.from(BUCKET).remove(toRemove)
    }
  } catch (error) {
    console.error('finishPendingUploads failed:', error)
  }

  return finalUrl
}
