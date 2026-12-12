'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createStore } from '../../backend/store/create-store'
import { checkSlug, makeSlug } from '../../backend/store/slug'
import LogoEditor from '../LogoEditor/LogoEditor'

export default function StoreForm() {
  const router = useRouter()

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugEdited, setSlugEdited] = useState(false)
  const [description, setDescription] = useState('')

  // All logo fields in one state object.
  const [logo, setLogo] = useState({
    logoType: 'TEXT',
    logoText: '',
    logoFont: 'system',
    logoColor: '#ffffff',
    logoBackground: '#0d4a43',
    logoShape: 'rounded',
    logoImageUrl: '',
  })

  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function handleNameChange(event) {
    const value = event.target.value
    setName(value)

    // Keep the address in sync with the name, until the user edits it.
    if (!slugEdited) setSlug(makeSlug(value))
  }

  function handleSlugChange(event) {
    setSlugEdited(true)
    setSlug(makeSlug(event.target.value))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const slugError = checkSlug(slug)
    if (slugError) {
      setError(slugError)
      return
    }

    setSaving(true)

    const result = await createStore({
      name,
      slug,
      description,
      ...logo,
      logoText: logo.logoText || name, // empty logo text = use store name
    })

    setSaving(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    // The new store opens in the admin panel.
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="store-form-card">
      <h1 className="store-form-title">Create your store</h1>
      <p className="store-form-subtitle">
        These details show on your store address and storefront.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="store-form-field">
          <label className="store-form-label" htmlFor="storeName">
            Store name
          </label>
          <input
            id="storeName"
            className="store-form-input"
            type="text"
            value={name}
            onChange={handleNameChange}
            placeholder="Enter your store name"
            maxLength={60}
            required
          />
        </div>

        <div className="store-form-field">
          <label className="store-form-label" htmlFor="storeSlug">
            Store address
          </label>
          <div className="store-form-slug">
            <input
              id="storeSlug"
              className="store-form-input"
              type="text"
              value={slug}
              onChange={handleSlugChange}
              placeholder="my-store"
              maxLength={40}
              required
            />
            <span className="store-form-domain">
              .{process.env.NEXT_PUBLIC_ROOT_DOMAIN}
            </span>
          </div>
          <p className="store-form-hint">
            Lowercase letters, numbers and hyphens only.
          </p>
        </div>

        <div className="store-form-field">
          <label className="store-form-label" htmlFor="storeDescription">
            About your store <span className="store-form-optional">(optional)</span>
          </label>
          <textarea
            id="storeDescription"
            className="store-form-textarea"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What do you sell? Keep it short."
            rows={3}
            maxLength={300}
          />
        </div>

        <LogoEditor
          value={logo}
          storeName={name}
          onChange={(nextLogo) => setLogo(nextLogo)}
        />

        {error ? <p className="store-form-error">{error}</p> : null}

        <button className="store-form-button" type="submit" disabled={saving}>
          {saving ? 'Creating...' : 'Create store'}
        </button>
      </form>
    </div>
  )
}
