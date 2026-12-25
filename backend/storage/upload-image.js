'use server'

import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { getCurrentUser } from '../auth/get-current-user'
import { prisma } from '../prisma'
import { rateLimit, clientIp } from '../rate-limit'

// Product photos and store images live in one public Supabase Storage bucket.
const BUCKET = 'product-images'
const MAX_BYTES = 5 * 1024 * 1024 // 5 MB after the browser compresses the image
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']
const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

// Reads the first bytes of the file to learn its real image type.
// file.type comes from the browser and can be spoofed, so it is not trusted.
function detectImageType(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg'
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png'
  }
  if (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString('ascii') === 'RIFF' &&
    bytes.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp'
  }
  return null
}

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

  const rl = rateLimit(`upload:${user.id || clientIp()}`, 20, 60 * 1000)
  if (!rl.ok) return { ok: false, error: 'Too many uploads. Please try again later.' }

  // Before the store is created (/create-store), the logo goes to a pending
  // folder owned by this user. Every other upload needs an existing store.
  const store = await prisma.store.findUnique({ where: { ownerId: user.id } })
  const folder = store ? store.id : `pending/${user.id}`

  // Cap pending uploads to stop a fresh account from filling the bucket.
  if (!store) {
    try {
      const client = storage()
      const { data: existing } = await client.storage.from(BUCKET).list(folder)
      if (Array.isArray(existing) && existing.length >= 5) {
        return { ok: false, error: 'Too many pending images. Finish creating your store first.' }
      }
    } catch {
      // Ignore listing errors; upload will still be attempted.
    }
  }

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
    const bytes = Buffer.from(await file.arrayBuffer())
    const detectedType = detectImageType(bytes)
    if (!ALLOWED.includes(detectedType)) {
      return { ok: false, error: 'Use a real JPG, PNG or WebP image.' }
    }

    const client = storage()
    await ensureBucket(client)

    // Folder per store keeps files apart. Extension follows the real type.
    const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${EXTENSIONS[detectedType]}`
    const path = `${folder}/${name}`

    const { error } = await client.storage
      .from(BUCKET)
      .upload(path, bytes, { contentType: detectedType, upsert: false })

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
