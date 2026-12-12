'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createReview } from '../../backend/review/create-review'

// Star rating and a short comment for ONE delivered product.
export default function ReviewForm({ storeSlug, productId }) {
  const router = useRouter()

  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!rating) {
      setError('Please choose 1 to 5 stars.')
      return
    }

    setSaving(true)
    const result = await createReview(storeSlug, { productId, rating, comment })
    setSaving(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    setRating(0)
    setComment('')
    router.refresh()
  }

  return (
    <form className="creview-form" onSubmit={handleSubmit}>
      <div className="creview-stars" role="group" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            className={`creview-star${value <= rating ? ' is-on' : ''}`}
            onClick={() => setRating(value)}
            aria-label={`${value} star${value > 1 ? 's' : ''}`}
            aria-pressed={value <= rating}
          >
            ★
          </button>
        ))}
      </div>

      <textarea
        className="creview-input"
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder="How was the product? (optional)"
        rows={2}
        maxLength={500}
      />

      {error ? <p className="cdash-error">{error}</p> : null}

      <button className="cdash-button creview-submit" type="submit" disabled={saving}>
        {saving ? 'Sending...' : 'Submit review'}
      </button>
    </form>
  )
}
