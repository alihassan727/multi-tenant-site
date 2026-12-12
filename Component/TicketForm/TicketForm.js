'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createTicket } from '../../backend/ticket/create-ticket'

// New support ticket: subject, message and an optional order.
export default function TicketForm({ storeSlug, orders }) {
  const router = useRouter()

  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [orderId, setOrderId] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSent(false)
    setSaving(true)

    const result = await createTicket(storeSlug, { subject, message, orderId })
    setSaving(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    setSubject('')
    setMessage('')
    setOrderId('')
    setSent(true)
    router.refresh()
  }

  return (
    <form className="cticket-form" onSubmit={handleSubmit}>
      <div className="cdash-field">
        <label className="cdash-label" htmlFor="ticketSubject">
          Subject
        </label>
        <input
          id="ticketSubject"
          className="cdash-input"
          type="text"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          placeholder="For example: My order is late"
          maxLength={120}
          required
        />
      </div>

      {orders.length ? (
        <div className="cdash-field">
          <label className="cdash-label" htmlFor="ticketOrder">
            Order <span className="cdash-hint">(optional)</span>
          </label>
          <select
            id="ticketOrder"
            className="cdash-input"
            value={orderId}
            onChange={(event) => setOrderId(event.target.value)}
          >
            <option value="">No order</option>
            {orders.map((order) => (
              <option key={order.id} value={order.id}>
                #{order.orderNumber}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="cdash-field">
        <label className="cdash-label" htmlFor="ticketMessage">
          Message
        </label>
        <textarea
          id="ticketMessage"
          className="cdash-input"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Tell the store what happened."
          rows={4}
          maxLength={1000}
          required
        />
      </div>

      {error ? <p className="cdash-error">{error}</p> : null}
      {sent ? <p className="cdash-saved">Ticket sent.</p> : null}

      <button className="cdash-button" type="submit" disabled={saving}>
        {saving ? 'Sending...' : 'Send ticket'}
      </button>
    </form>
  )
}
