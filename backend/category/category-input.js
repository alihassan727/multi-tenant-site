// Checks and cleans the category form input.
// Returns { error } or { data }.
import { isOwnBucketImage } from '../storage/image-url'

function isHttpUrl(value) {
  return /^https?:\/\/.+/i.test(value)
}

export function readCategoryInput(input) {
  const name = String((input && input.name) || '').trim()
  const featured = Boolean(input && input.featured)
  const featuredImageUrl = String((input && input.featuredImageUrl) || '').trim()

  if (name.length < 2) return { error: 'Category name is too short.' }
  if (name.length > 40) {
    return { error: 'Category name must be 40 characters or fewer.' }
  }
  if (featuredImageUrl && !isOwnBucketImage(featuredImageUrl)) {
    return { error: 'Upload a category image first.' }
  }

  return {
    data: {
      name,
      featured,
      featuredImageUrl: featuredImageUrl || null,
    },
  }
}
