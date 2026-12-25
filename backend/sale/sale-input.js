// Checks and cleans one sale form input.
// Returns { error } or { data, productIds }.
import { isOwnBucketImage } from '../storage/image-url'

function isHttpUrl(value) {
  return /^https?:\/\/.+/i.test(value)
}

// A date input gives "2026-12-15" (or "" for empty).
// Start of that day for startsAt, end of that day for endsAt.
function readDay(value, endOfDay) {
  const text = String(value || '').trim()
  if (!text) return null
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return undefined
  return new Date(`${text}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}`)
}

export function readSaleInput(input) {
  const title = String((input && input.title) || '').trim()
  const description = String((input && input.description) || '').trim()
  const badge = String((input && input.badge) || '').trim()
  const imageUrl = String((input && input.imageUrl) || '').trim()
  const isActive = Boolean(input && input.isActive)
  const position = Number(input && input.position)
  const discountPercent = Number(input && input.discountPercent)

  const startsAt = readDay(input && input.startsAt, false)
  const endsAt = readDay(input && input.endsAt, true)

  const rawIds = input && input.productIds
  const list = Array.isArray(rawIds) ? rawIds : typeof rawIds === 'string' ? [rawIds] : []
  // One id per product, no empty text, no duplicates.
  const productIds = [...new Set(list.map((id) => String(id).trim()).filter(Boolean))]

  if (title.length < 2) return { error: 'Sale title is too short.' }
  if (title.length > 60) {
    return { error: 'Sale title must be 60 characters or fewer.' }
  }
  if (description.length > 300) {
    return { error: 'Description must be 300 characters or fewer.' }
  }
  if (badge.length > 30) {
    return { error: 'The badge must be 30 characters or fewer.' }
  }
  if (imageUrl && !isOwnBucketImage(imageUrl)) {
    return { error: 'Upload a sale image first.' }
  }
  if (!Number.isInteger(position) || position < 0 || position > 99) {
    return { error: 'Order must be a whole number from 0 to 99.' }
  }
  if (!Number.isInteger(discountPercent) || discountPercent < 0 || discountPercent > 95) {
    return { error: 'Discount must be a whole number from 0 to 95.' }
  }
  if (startsAt === undefined || endsAt === undefined) {
    return { error: 'Pick the sale dates again.' }
  }
  if (startsAt && endsAt && endsAt < startsAt) {
    return { error: 'The end date must be after the start date.' }
  }
  if (productIds.length > 100) {
    return { error: 'A sale can hold 100 products or fewer.' }
  }

  return {
    data: {
      title,
      description: description || null,
      badge: badge || null,
      imageUrl: imageUrl || null,
      isActive,
      position,
      discountPercent,
      startsAt,
      endsAt,
    },
    productIds,
  }
}
