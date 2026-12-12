// Checks and cleans one sale form input.
// Returns { error } or { data }.
function isHttpUrl(value) {
  return /^https?:\/\/.+/i.test(value)
}

export function readSaleInput(input) {
  const title = String((input && input.title) || '').trim()
  const description = String((input && input.description) || '').trim()
  const badge = String((input && input.badge) || '').trim()
  const imageUrl = String((input && input.imageUrl) || '').trim()
  const isActive = Boolean(input && input.isActive)
  const position = Number(input && input.position)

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
  if (imageUrl && !isHttpUrl(imageUrl)) {
    return { error: 'Upload a sale image first.' }
  }
  if (!Number.isInteger(position) || position < 0 || position > 99) {
    return { error: 'Order must be a whole number from 0 to 99.' }
  }

  return {
    data: {
      title,
      description: description || null,
      badge: badge || null,
      imageUrl: imageUrl || null,
      isActive,
      position,
    },
  }
}
