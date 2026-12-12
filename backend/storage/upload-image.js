'use server'

import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { getCurrentUser } from '../auth/get-current-user'
import { prisma } from '../prisma'

// Product photos and store images live in one public Supabase Storage bucket.
const BUCKET = 'product-images'
const MAX_BYTES = 5 * 1024 * 1024 // 5 MB after the browser compresses the image
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']

// The service role key can write files. It is used on the server only.
function storage() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is missing in .env.local')
  }

  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

// The bucket is created once, then reused.
let bucketReady = false

async function ensureBucket(client) {
  if (bucketReady) return

  const { error } = await client.storage.createBucket(BUCKET, {
    public: true,
    fileSizeLimit: MAX_BYTES,
  })

  // "already exists" is fine: the bucket is there.
  if (error && !/already exists/i.test(error.message)) throw error

  bucketReady = true
}

// Uploads ONE image to the logged-in owner's store folder.
// The browser sends a resized JPEG, so files stay small.
// Returns { ok: true, url } or { ok: false, error }.
async function uploadStoreImageFile(formData) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const store = await prisma.store.findUnique({ where: { ownerId: user.id } })
  if (!store) return { ok: false, error: 'Store not found.' }

  const file = formData.get('file')
  if (!file || typeof file === 'string' || file.size === 0) {
    return { ok: false, error: 'No image was received.' }
  }
  if (!ALLOWED.includes(file.type)) {
    return { ok: false, error: 'Use a JPG, PNG or WebP image.' }
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, error: 'This image is still too large. Try a smaller one.' }
  }

  try {
    const client = storage()
    await ensureBucket(client)

    const bytes = Buffer.from(await file.arrayBuffer())
    // Folder per store keeps files apart.
    const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`
    const path = `${store.id}/${name}`

    const { error } = await client.storage
      .from(BUCKET)
      .upload(path, bytes, { contentType: file.type, upsert: false })

    if (error) return { ok: false, error: 'Upload failed. Please try again.' }

    const {
      data: { publicUrl },
    } = client.storage.from(BUCKET).getPublicUrl(path)

    return { ok: true, url: publicUrl }
  } catch {
    return {
      ok: false,
      error: 'Upload failed. Check SUPABASE_SERVICE_ROLE_KEY and try again.',
    }
  }
}

// A photo of a product.
export async function uploadProductImage(formData) {
  return uploadStoreImageFile(formData)
}

// A single image for the store: hero, sale card, or category card.
export async function uploadStoreImage(formData) {
  return uploadStoreImageFile(formData)
}
