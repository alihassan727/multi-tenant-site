// Checks and cleans one advertisement form input.
// Returns { error } or { data }.
import { isOwnBucketImage } from '../storage/image-url'

function isHttpUrl(value) {
  return /^https?:\/\/[^\s]+$/i.test(value)
}

// A site path only: "/" is fine, but "//host" and "/\\host" open another site.
function isSafeHref(value) {
  if (isHttpUrl(value)) return true
  return (
    value.startsWith('/') &&
    !value.startsWith('//') &&
    !value.startsWith('/\\')
  )
}

export function readAdInput(input) {
  const title = String((input && input.title) || '').trim()
  const text = String((input && input.text) || '').trim()
  const imageUrl = String((input && input.imageUrl) || '').trim()
  const linkUrl = String((input && input.linkUrl) || '').trim()
  const linkLabel = String((input && input.linkLabel) || '').trim()
  const isActive = Boolean(input && input.isActive)
  const position = Number(input && input.position)

  if (title.length < 2) return { error: 'Advertisement title is too short.' }
  if (title.length > 60) {
    return { error: 'Title must be 60 characters or fewer.' }
  }
  if (text.length > 200) {
    return { error: 'Text must be 200 characters or fewer.' }
  }
  if (imageUrl && !isOwnBucketImage(imageUrl)) {
    return { error: 'Upload an advertisement image first.' }
  }
  if (linkUrl && !isSafeHref(linkUrl)) {
    return { error: 'The link must start with / or http.' }
  }
  if (linkLabel.length > 30) {
    return { error: 'The button text must be 30 characters or fewer.' }
  }
  if (linkLabel && !linkUrl) {
    return { error: 'Add a link for the button, or clear its text.' }
  }
  if (!Number.isInteger(position) || position < 0 || position > 99) {
    return { error: 'Order must be a whole number from 0 to 99.' }
  }

  const hasButton = Boolean(linkUrl && linkLabel)

  return {
    data: {
      title,
      text: text || null,
      imageUrl: imageUrl || null,
      linkUrl: linkUrl || null,
      linkLabel: hasButton ? linkLabel : null,
      isActive,
      position,
    },
  }
}
