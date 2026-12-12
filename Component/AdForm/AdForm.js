'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createAd } from '../../backend/ad/create-ad'
import { updateAd } from '../../backend/ad/update-ad'
import ImagePicker from '../ImagePicker/ImagePicker'
import AdPreview from '../AdPreview/AdPreview'

// One form for both jobs: add an advertisement, or edit an existing one.
export default function AdForm({ ad = null }) {
  const router = useRouter()
  const editing = Boolean(ad)

  const [title, setTitle] = useState(ad ? ad.title : '')
  const [text, setText] = useState(ad ? ad.text || '' : '')
  const [imageUrl, setImageUrl] = useState(ad ? ad.imageUrl || '' : '')
  const [linkUrl, setLinkUrl] = useState(ad ? ad.linkUrl || '' : '')
  const [linkLabel, setLinkLabel] = useState(ad ? ad.linkLabel || '' : '')
  const [position, setPosition] = useState(ad ? String(ad.position) : '0')
  const [isActive, setIsActive] = useState(ad ? ad.isActive : true)

  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)

    const payload = {
      title,
      text,
      imageUrl,
      linkUrl,
      linkLabel,
      isActive,
      position: Number(position),
    }

    const result = editing ? await updateAd(ad.id, payload) : await createAd(payload)

    setSaving(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    router.push('/dashboard/ads')
    router.refresh()
  }

  return (
    <div className="edit-split">
      <form className="product-form" onSubmit={handleSubmit}>
      <div className="product-field">
        <label className="product-label" htmlFor="adTitle">
          Title
        </label>
        <input
          id="adTitle"
          className="product-input"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="For example: Free delivery this week"
          maxLength={60}
          required
        />
      </div>

      <div className="product-field">
        <label className="product-label" htmlFor="adText">
          Text <span className="product-optional">(optional)</span>
        </label>
        <textarea
          id="adText"
          className="product-textarea"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="One short line for the banner."
          rows={2}
          maxLength={200}
        />
      </div>

      <ImagePicker
        label="Banner image (optional)"
        value={imageUrl}
        onChange={setImageUrl}
        wide
        hint="Wide images look best, for example 1600 × 400."
      />

      <div className="product-row">
        <div className="product-field">
          <label className="product-label" htmlFor="adLinkUrl">
            Button link <span className="product-optional">(optional)</span>
          </label>
          <input
            id="adLinkUrl"
            className="product-input"
            type="text"
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            placeholder="https://example.com or /store/your-store#products"
          />
        </div>

        <div className="product-field">
          <label className="product-label" htmlFor="adLinkLabel">
            Button text
          </label>
          <input
            id="adLinkLabel"
            className="product-input"
            type="text"
            value={linkLabel}
            onChange={(event) => setLinkLabel(event.target.value)}
            placeholder="Shop now"
            maxLength={30}
          />
        </div>
      </div>

      <div className="product-row">
        <div className="product-field">
          <label className="product-label" htmlFor="adPosition">
            Display order
          </label>
          <input
            id="adPosition"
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

      <label className="product-check">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(event) => setIsActive(event.target.checked)}
        />
        <span>Show this advertisement on the home page</span>
      </label>

      {error ? <p className="store-form-error">{error}</p> : null}

      <div className="product-actions">
        <button className="product-save" type="submit" disabled={saving}>
          {saving ? 'Saving...' : editing ? 'Save changes' : 'Add advertisement'}
        </button>
        <Link className="dash-button" href="/dashboard/ads">
          Cancel
        </Link>
        </div>
      </form>

      <AdPreview
        title={title}
        text={text}
        imageUrl={imageUrl}
        linkLabel={linkLabel}
      />
    </div>
  )
}
