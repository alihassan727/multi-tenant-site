'use client'

import { useState } from 'react'
import './ProductGallery.css'

// Customer product gallery: one big photo, small photos under it.
// Clicking a small photo shows it big.
export default function ProductGallery({ images, name }) {
  const [active, setActive] = useState(0)

  if (!images.length) {
    return <div className="pg-stage is-empty">No photo yet</div>
  }

  // If the list changes, keep the index inside it.
  const index = Math.min(active, images.length - 1)

  return (
    <div className="pg">
      <div className="pg-stage">
        <img
          src={images[index]}
          alt={`${name} photo ${index + 1}`}
          fetchpriority="high"
          decoding="async"
        />
      </div>

      {images.length > 1 ? (
        <div className="pg-thumbs">
          {images.map((url, i) => (
            <button
              type="button"
              key={`${url}-${i}`}
              className={`pg-thumb ${i === index ? 'is-on' : ''}`}
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
            >
              <img src={url} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
