// Shrinks a photo in the browser before upload.
// Longest side becomes 1400px and the file becomes a JPEG, so uploads stay small.
// maxSize is the longest side in pixels. Default 1400.
export async function compressImage(file, maxSize = 1400) {
  const bitmap = await createImageBitmap(file)
  const MAX = maxSize
  const scale = Math.min(1, MAX / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d')
  // White behind the photo, because a JPEG has no transparency.
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)
  context.drawImage(bitmap, 0, 0, width, height)

  if (typeof bitmap.close === 'function') bitmap.close()

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.72)
  )

  if (!blob) throw new Error('Could not compress this image.')

  return new File([blob], 'product.jpg', { type: 'image/jpeg' })
}
