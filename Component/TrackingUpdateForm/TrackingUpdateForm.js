'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { addTrackingEvent } from '../../backend/order/add-tracking-event'
import {
  nextStatuses,
  orderStatusLabel,
} from '../../backend/order/order-status'
import ImagePicker from '../ImagePicker/ImagePicker'

// Adds one update to the order timeline: a step, a time, a note, a photo.
// The same action moves the order status to that step.
export default function TrackingUpdateForm({ orderId, status }) {
  const router = useRouter()
  const steps = nextStatuses(status)

  const [step, setStep] = useState(steps[0] || '')
  const [happenedAt, setHappenedAt] = useState('')
  const [note, setNote] = useState('')
  const [imageUrl, setImageUrl] = useState('')

  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  // The browser clock fills the date box after mount, not on the server.
  useEffect(() => {
    const now = new Date()
    const pad = (value) => String(value).padStart(2, '0')
    setHappenedAt(
      `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
        now.getDate()
      )}T${pad(now.getHours())}:${pad(now.getMinutes())}`
    )
  }, [])

  if (steps.length === 0) {
    return (
      <p className="order-status-note">
        This order cannot move again. Its timeline is below.
      </p>
    )
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaved(false)
    setSaving(true)

    const result = await addTrackingEvent(orderId, {
      status: step,
      happenedAt,
      note,
      imageUrl,
    })

    setSaving(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    setSaved(true)
    setNote('')
    setImageUrl('')
    const left = nextStatuses(result.status)
    setStep(left[0] || '')
    router.refresh()
  }

  return (
    <form className="tracking-form" onSubmit={handleSubmit}>
      <div className="product-row">
        <div className="product-field">
          <label className="product-label" htmlFor="trackingStep">
            Step
          </label>
          <select
            id="trackingStep"
            className="product-input"
            value={step}
            onChange={(event) => setStep(event.target.value)}
          >
            {steps.map((next) => (
              <option key={next} value={next}>
                {orderStatusLabel(next)}
              </option>
            ))}
          </select>
        </div>

        <div className="product-field">
          <label className="product-label" htmlFor="trackingTime">
            Date and time
          </label>
          <input
            id="trackingTime"
            className="product-input"
            type="datetime-local"
            value={happenedAt}
            onChange={(event) => setHappenedAt(event.target.value)}
          />
        </div>
      </div>

      <div className="product-field">
        <label className="product-label" htmlFor="trackingNote">
          Note for the customer <span className="product-optional">(optional)</span>
        </label>
        <textarea
          id="trackingNote"
          className="product-textarea"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="For example: Your order reached our warehouse in Lahore."
          rows={2}
          maxLength={200}
        />
      </div>

      <ImagePicker
        label="Packaging photo (optional)"
        value={imageUrl}
        onChange={setImageUrl}
        hint="The customer sees this photo in the timeline."
      />

      {error ? <p className="orders-error">{error}</p> : null}
      {saved ? <p className="orders-saved">Timeline update saved.</p> : null}

      <button className="product-save" type="submit" disabled={saving}>
        {saving ? 'Saving...' : 'Add update'}
      </button>
    </form>
  )
}
