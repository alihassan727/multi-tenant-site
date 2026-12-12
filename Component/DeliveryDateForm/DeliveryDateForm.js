'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { setExpectedDelivery } from '../../backend/order/set-expected-delivery'

// The day the shop expects to deliver. The customer sees this date.
export default function DeliveryDateForm({ orderId, value }) {
  const router = useRouter()
  const [day, setDay] = useState(value || '')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaved(false)
    setSaving(true)

    const result = await setExpectedDelivery(orderId, day)
    setSaving(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    setSaved(true)
    router.refresh()
  }

  return (
    <form className="delivery-date-form" onSubmit={handleSubmit}>
      <div className="product-field">
        <label className="product-label" htmlFor="expectedDelivery">
          Expected delivery date <span className="product-optional">(optional)</span>
        </label>
        <input
          id="expectedDelivery"
          className="product-input"
          type="date"
          value={day}
          onChange={(event) => setDay(event.target.value)}
        />
      </div>

      {error ? <p className="orders-error">{error}</p> : null}
      {saved ? <p className="orders-saved">Date saved.</p> : null}

      <button className="product-save" type="submit" disabled={saving}>
        {saving ? 'Saving...' : 'Save date'}
      </button>
    </form>
  )
}
