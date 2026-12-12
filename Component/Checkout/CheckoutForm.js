'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createOrder } from '../../backend/order/create-order'
import { useCart } from '../Cart/CartContext'
import { formatPrice } from '../../backend/product/format-price'

export default function CheckoutForm({ storeSlug, storeId, customer }) {
  const router = useRouter()
  const { items, total, clear } = useCart()

  const [fullName, setFullName] = useState(customer ? customer.fullName || '' : '')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState(customer ? customer.email || '' : '')
  const [address, setAddress] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const base = `/store/${storeSlug}`

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (items.length === 0) {
      setError('Your cart is empty.')
      return
    }

    setLoading(true)

    const result = await createOrder(storeSlug, {
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        options: item.options,
      })),
      customer: {
        fullName,
        phone,
        email,
        address,
        note,
      },
    })

    setLoading(false)

    if (!result || !result.ok) {
      setError((result && result.error) || 'Could not place the order.')
      return
    }

    clear()
    router.push(`${base}/order/${result.orderId}`)
    router.refresh()
  }

  return (
    <div className="checkout-card">
      <h1 className="checkout-title">Checkout</h1>
      <p className="checkout-subtitle">Enter your details to place the order.</p>

      <form onSubmit={handleSubmit}>
        <div className="checkout-field">
          <label className="checkout-label" htmlFor="cname">
            Full name
          </label>
          <input
            id="cname"
            className="checkout-input"
            type="text"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
          />
        </div>

        <div className="checkout-field">
          <label className="checkout-label" htmlFor="cphone">
            Phone
          </label>
          <input
            id="cphone"
            className="checkout-input"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            required
          />
        </div>

        <div className="checkout-field">
          <label className="checkout-label" htmlFor="cemail">
            Email (optional)
          </label>
          <input
            id="cemail"
            className="checkout-input"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div className="checkout-field">
          <label className="checkout-label" htmlFor="caddress">
            Address
          </label>
          <textarea
            id="caddress"
            className="checkout-input"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            rows={3}
            required
          />
        </div>

        <div className="checkout-field">
          <label className="checkout-label" htmlFor="cnote">
            Note (optional)
          </label>
          <textarea
            id="cnote"
            className="checkout-input"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
          />
        </div>

        {error ? <p className="checkout-error">{error}</p> : null}

        <div className="checkout-summary">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>

        <button className="checkout-button" type="submit" disabled={loading}>
          {loading ? 'Placing order...' : 'Place order'}
        </button>
      </form>
    </div>
  )
}