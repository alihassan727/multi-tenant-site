import { createClient as createSupabaseClient } from '@supabase/supabase-js'

const BUCKET = 'product-images'
const MARKER = `/storage/v1/object/public/${BUCKET}/`

// Turns a public URL back into the file path inside the bucket.
// https://.../object/public/product-images/store1/a.jpg -> store1/a.jpg
export function imagePath(url) {
  const index = String(url || '').indexOf(MARKER)
  if (index === -1) return null

  return decodeURIComponent(url.slice(index + MARKER.length))
}

// Removes one image file. Never throws: a missing file is not an error
// for the user, and an orphan file only wastes a little space.
// storeId must be the owning store's id; the path must start with
// `${storeId}/` and must not contain '..' (path traversal guard).
export async function deleteImageFile(url, storeId) {
  const path = imagePath(url)
  if (!path) return
  if (!storeId) return
  if (path.includes('..')) return
  if (!path.startsWith(`${storeId}/`)) return

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceKey) return

  try {
    const client = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      serviceKey,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )

    await client.storage.from(BUCKET).remove([path])
  } catch {
    // Ignore: the database row is already gone.
  }
}