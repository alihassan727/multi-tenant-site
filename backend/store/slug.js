import { isReservedSlug } from '../tenancy/reserved-slugs'

// "My Shop!" -> "my-shop"
export function makeSlug(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
}

// Returns an error message, or '' when the slug is fine.
// Used in the form (fast feedback) and again on the server (real check).
export function checkSlug(slug) {
  if (slug.length < 3) return 'Store address must be at least 3 characters.'
  if (slug.length > 40) return 'Store address must be 40 characters or fewer.'
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return 'Use only lowercase letters, numbers and hyphens.'
  }
  if (slug.startsWith('-') || slug.endsWith('-')) {
    return 'Store address cannot start or end with a hyphen.'
  }
  if (isReservedSlug(slug)) {
    return 'This store address is reserved. Pick another one.'
  }
  return ''
}
