'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createSale } from '../../backend/sale/create-sale'
import { updateSale } from '../../backend/sale/update-sale'
import ImagePicker from '../ImagePicker/ImagePicker'

// One form for both jobs: add a sale card, or edit an existing one.
export default function SaleForm({ sale = null }) {
  const router = useRouter()
  const editing = Boolean(sale)

  const [title, setTitle] = useState(sale ? sale.title : '')
  const [description, setDescription] = useState(sale ? sale.description || '' : '')
  const [badge, setBadge] = useState(sale ? sale.badge || '' : '')
  const [imageUrl, setImageUrl] = useState(sale ? sale.imageUrl || '' : '')
  const [position, setPosition] = useState(sale ? String(sale.position) : '0')
  const [isActive, setIsActive] = useState(sale ? sale.isActive : true)

  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)

    const payload = {
      title,
      description,
      badge,
      imageUrl,
      isActive,
      position: Number(position),
    }

    const result = editing
      ? await updateSale(sale.id, payload)
      : await createSale(payload)

    setSaving(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    router.push('/dashboard/sales')
    router.refresh()
  }

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <div className="product-field">
        <label className="product-label" htmlFor="saleTitle">
          Sale title
        </label>
        <input
          id="saleTitle"
          className="product-input"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="For example: Winter clearance"
          maxLength={60}
          required
        />
      </div>

      <div className="product-row">
        <div className="product-field">
          <label className="product-label" htmlFor="saleBadge">
            Badge <span className="product-optional">(optional)</span>
          </label>
          <input
            id="saleBadge"
            className="product-input"
            type="text"
            value={badge}
            onChange={(event) => setBadge(event.target.value)}
            placeholder="Up to 40% off"
            maxLength={30}
          />
        </div>

        <div className="product-field">
          <label className="product-label" htmlFor="salePosition">
            Display order
          </label>
          <input
            id="salePosition"
            className="product-input"
            type="number"
            min="0"
            max="99"
            step="1"
            value={position}
            onChange={(event) => setPosition(event.target.value)}
            required
          />
          <p className="product-hint">Lower numbers show first.</p>
        </div>
      </div>

      <div className="product-field">
        <label className="product-label" htmlFor="saleDescription">
          Description <span className="product-optional">(optional)</span>
        </label>
        <textarea
          id="saleDescription"
          className="product-textarea"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What is on sale, and until when."
          rows={3}
          maxLength={300}
        />
      </div>

      <ImagePicker
        label="Sale image (optional)"
        value={imageUrl}
        onChange={setImageUrl}
        wide
        hint="Shown on the sale card. Wide images look best."
      />

      <label className="product-check">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(event) => setIsActive(event.target.checked)}
        />
        <span>Show this sale on the home page</span>
      </label>

      {error ? <p className="store-form-error">{error}</p> : null}

      <div className="product-actions">
        <button className="product-save" type="submit" disabled={saving}>
          {saving ? 'Saving...' : editing ? 'Save changes' : 'Add sale'}
        </button>
        <Link className="dash-button" href="/dashboard/sales">
          Cancel
        </Link>
      </div>
    </form>
  )
}
