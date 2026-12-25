// Shared helper: checks that an image URL points at our own Supabase Storage
// bucket, not at an arbitrary host. Used by every input validator so a store
// admin cannot sneak another store's (or any external) image URL into a record
// and later delete it through our service-role storage client.
const BUCKET_PATH = '/storage/v1/object/public/product-images/'

export function uploadedImagePrefix() {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  return base ? `${base.replace(/\/$/, '')}${BUCKET_PATH}` : ''
}

export function isOwnBucketImage(url) {
  const value = String(url || '').trim()
  if (!value) return true // empty is allowed; callers handle required-ness
  const prefix = uploadedImagePrefix()
  if (prefix) return value.startsWith(prefix)
  // No configured URL: fall back to a plain http(s) check (dev safety).
  return /^https?:\/\/.+/i.test(value)
}