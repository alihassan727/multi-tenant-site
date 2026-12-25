// Shrinks a photo in the browser before upload.
// Longest side becomes maxSize (default 1400px) and the file becomes WebP,
// so uploads stay small and the storefront loads faster.
export async function compressImage(file, maxSize = 1400) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d')
  // White behind the photo, so a photo with transparency keeps a clean edge.
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)
  context.drawImage(bitmap, 0, 0, width, height)

  if (typeof bitmap.close === 'function') bitmap.close()

  // WebP is much smaller than JPEG. Very old browsers fall back to JPEG.
  let blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, 'image/webp', 0.8)
  )
  let type = 'image/webp'
  let extension = 'webp'

  if (!blob) {
    blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.72)
    )
    type = 'image/jpeg'
    extension = 'jpg'
  }

  if (!blob) throw new Error('Could not compress this image.')

  return new File([blob], `photo.${extension}`, { type })
}
