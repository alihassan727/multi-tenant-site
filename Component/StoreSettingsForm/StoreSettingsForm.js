'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { updateStore } from '../../backend/store/update-store'
import LogoEditor from '../LogoEditor/LogoEditor'

// Store details form. The slug is shown but not editable yet.
export default function StoreSettingsForm({ store }) {
  const router = useRouter()

  const [name, setName] = useState(store.name)
  const [description, setDescription] = useState(store.description || '')
  const [logo, setLogo] = useState({
    logoType: store.logoType,
    logoText: store.logoText || '',
    logoFont: store.logoFont || 'system',
    logoColor: store.logoColor || '#ffffff',
    logoBackground: store.logoBackground || '#0d4a43',
    logoShape: store.logoShape || 'rounded',
    logoImageUrl: store.logoImageUrl || '',
  })

  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaved(false)
    setSaving(true)

    const result = await updateStore({
      name,
      description,
      ...logo,
      logoText: logo.logoText || name,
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
    <div className="settings-panel">
      <form className="store-form-card" onSubmit={handleSubmit}>
        <div className="store-form-field">
          <label className="store-form-label" htmlFor="storeName">
            Store name
          </label>
          <input
            id="storeName"
            className="store-form-input"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
            required
          />
        </div>

        <div className="store-form-field">
          <span className="store-form-label">Store address</span>
          <div className="settings-address">{store.slug}</div>
          <p className="store-form-hint">
            The address cannot change yet. Old links would stop working.
          </p>
        </div>

        <div className="store-form-field">
          <label className="store-form-label" htmlFor="storeDescription">
            About your store{' '}
            <span className="store-form-optional">(optional)</span>
          </label>
          <textarea
            id="storeDescription"
            className="store-form-textarea"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            maxLength={300}
          />
        </div>

        <LogoEditor
          value={logo}
          storeName={name}
          onChange={(nextLogo) => {
            setSaved(false)
            setLogo(nextLogo)
          }}
        />

        {error ? <p className="store-form-error">{error}</p> : null}
        {saved ? (
          <p className="settings-saved">Saved. Your storefront shows the new details.</p>
        ) : null}

        <button className="store-form-button" type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </div>
  )
}
