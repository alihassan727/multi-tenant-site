'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { updateHero } from '../../backend/store/update-hero'
import ImagePicker from '../ImagePicker/ImagePicker'
import HeroPreview from '../HeroPreview/HeroPreview'

// Home page hero editor: image, title, subtitle and one button.
export default function HeroForm({ store }) {
  const router = useRouter()

  const [title, setTitle] = useState(store.heroTitle || '')
  const [subtitle, setSubtitle] = useState(store.heroSubtitle || '')
  const [imageUrl, setImageUrl] = useState(store.heroImageUrl || '')
  const [buttonLabel, setButtonLabel] = useState(store.heroButtonLabel || '')
  const [buttonHref, setButtonHref] = useState(store.heroButtonHref || '')

  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaved(false)
    setSaving(true)

    const result = await updateHero({
      title,
      subtitle,
      imageUrl,
      buttonLabel,
      buttonHref,
    })

    setSaving(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    setSaved(true)
    router.refresh()
  }

  return (
    <div className="edit-split">
      <form className="custom-form" onSubmit={handleSubmit}>
      <ImagePicker
        label="Hero image"
        value={imageUrl}
        onChange={(url) => {
          setSaved(false)
          setImageUrl(url)
        }}
        wide
        hint="Wide images look best, for example 1600 × 700."
      />

      <div className="custom-field">
        <label className="product-label" htmlFor="heroTitle">
          Hero title
        </label>
        <input
          id="heroTitle"
          className="product-input"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="For example: New season, new colours"
          maxLength={60}
        />
        <p className="product-hint">
          Leave it empty to show the store name instead.
        </p>
      </div>

      <div className="custom-field">
        <label className="product-label" htmlFor="heroSubtitle">
          Subtitle <span className="product-optional">(optional)</span>
        </label>
        <textarea
          id="heroSubtitle"
          className="product-textarea"
          value={subtitle}
          onChange={(event) => setSubtitle(event.target.value)}
          placeholder="One short line about your store or this offer."
          rows={2}
          maxLength={160}
        />
      </div>

      <div className="product-row">
        <div className="custom-field">
          <label className="product-label" htmlFor="heroButtonLabel">
            Button text <span className="product-optional">(optional)</span>
          </label>
          <input
            id="heroButtonLabel"
            className="product-input"
            type="text"
            value={buttonLabel}
            onChange={(event) => setButtonLabel(event.target.value)}
            placeholder="Shop now"
            maxLength={40}
          />
        </div>

        <div className="custom-field">
          <label className="product-label" htmlFor="heroButtonHref">
            Button link
          </label>
          <input
            id="heroButtonHref"
            className="product-input"
            type="text"
            value={buttonHref}
            onChange={(event) => setButtonHref(event.target.value)}
            placeholder="/store/your-store#products"
          />
        </div>
      </div>

      {error ? <p className="store-form-error">{error}</p> : null}
      {saved ? <p className="settings-saved">Saved. The home page is updated.</p> : null}

        <button className="product-save" type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save hero'}
        </button>
      </form>

      <HeroPreview
        storeName={store.name}
        title={title}
        subtitle={subtitle}
        imageUrl={imageUrl}
        buttonLabel={buttonLabel}
      />
    </div>
  )
}
