'use client'

import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { uploadStoreImage } from '../../backend/storage/upload-image'
import { compressImage } from '../../admin/Products/compress-image'

// Picks and uploads ONE image. No URL typing: the admin chooses a file.
// The parent keeps the uploaded URL in `value`.
export default function ImagePicker({
  label,
  value,
  onChange,
  hint,
  wide = false,
  maxWidth = 1600,
}) {
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)

  async function handleFile(event) {
    const file = (event.target.files || [])[0]
    event.target.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file.')
      return
    }

    setBusy(true)

    try {
      const small = await compressImage(file, maxWidth)
      const formData = new FormData()
      formData.append('file', small)

      const result = await uploadStoreImage(formData)
      if (!result.ok) {
        toast.error(result.error)
        return
      }

      onChange(result.url)
      toast.success('Image uploaded.')
    } catch {
      toast.error('Could not read this image. Try another one.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="image-picker">
      {label ? <span className="product-label">{label}</span> : null}

      {value ? (
        <div className={`image-picker-preview ${wide ? 'is-wide' : ''}`}>
          <img
            className="image-picker-photo"
            src={value}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <div className="image-picker-actions">
            <button
              className="image-picker-button"
              type="button"
              onClick={() => inputRef.current && inputRef.current.click()}
              disabled={busy}
            >
              {busy ? 'Uploading...' : 'Change'}
            </button>
            <button
              className="image-picker-button is-remove"
              type="button"
              onClick={() => onChange('')}
              disabled={busy}
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          className={`image-picker-add ${wide ? 'is-wide' : ''}`}
          type="button"
          onClick={() => inputRef.current && inputRef.current.click()}
          disabled={busy}
        >
          {busy ? 'Uploading...' : '+ Choose image'}
        </button>
      )}

      <input
        ref={inputRef}
        className="product-image-input"
        type="file"
        accept="image/*"
        onChange={handleFile}
      />

      <p className="product-hint">
        {hint ||
          'Your browser shrinks the photo, converts it to WebP and compresses it before upload.'}
      </p>
    </div>
  )
}
