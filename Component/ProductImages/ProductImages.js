'use client'

import { useRef, useState } from 'react'
import { uploadProductImage } from '../../backend/storage/upload-image'
import { compressImage } from './compress-image'

// Photo picker for a product: up to 5 images.
// Each image is resized and compressed here, then uploaded.
// The parent keeps the list of image URLs.
export default function ProductImages({ images, onChange, max = 5 }) {
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const full = images.length >= max

  async function handleFiles(event) {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (!files.length) return

    setError('')
    setBusy(true)

    const next = [...images]

    for (const file of files) {
      if (next.length >= max) break

      if (!file.type.startsWith('image/')) {
        setError('Please choose an image file.')
        continue
      }

      try {
        const small = await compressImage(file)
        const formData = new FormData()
        formData.append('file', small)

        const result = await uploadProductImage(formData)
        if (!result.ok) {
          setError(result.error)
          continue
        }

        next.push(result.url)
        onChange([...next])
      } catch {
        setError('Could not read this image. Try another one.')
      }
    }

    setBusy(false)
  }

  function remove(index) {
    onChange(images.filter((_, position) => position !== index))
  }

  return (
    <div className="product-field">
      <span className="product-label">
        Images <span className="product-optional">(up to {max})</span>
      </span>

      <div className="product-images">
        {images.map((url, index) => (
          <div className="product-image" key={url}>
            <img className="product-image-photo" src={url} alt="" />
            {index === 0 ? (
              <span className="product-image-tag">Cover</span>
            ) : null}
            <button
              className="product-image-remove"
              type="button"
              onClick={() => remove(index)}
              aria-label="Remove image"
            >
              ×
            </button>
          </div>
        ))}

        {!full ? (
          <button
            className="product-image-add"
            type="button"
            onClick={() => inputRef.current && inputRef.current.click()}
            disabled={busy}
          >
            {busy ? 'Uploading...' : '+ Add image'}
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        className="product-image-input"
        type="file"
        accept="image/*"
        multiple
        onChange={handleFiles}
      />

      <p className="product-hint">
        Your browser shrinks each photo to 1400px and compresses it before
        upload. The first image is the cover.
      </p>

      {error ? <p className="store-form-error">{error}</p> : null}
    </div>
  )
}
