'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { saveFeatures } from '../../backend/store/save-features'

const MAX_FEATURES = 8

// Editor for the small features strip under the hero.
// Each row has a title and an optional line of text.
export default function FeatureEditor({ features }) {
  const router = useRouter()

  const [rows, setRows] = useState(() =>
    features.map((feature) => ({
      key: feature.id,
      title: feature.title,
      text: feature.text || '',
    }))
  )

  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  function updateRow(index, field, value) {
    setSaved(false)
    setRows((current) =>
      current.map((row, position) =>
        position === index ? { ...row, [field]: value } : row
      )
    )
  }

  function addRow() {
    if (rows.length >= MAX_FEATURES) return
    setSaved(false)
    setRows((current) => [
      ...current,
      { key: crypto.randomUUID(), title: '', text: '' },
    ])
  }

  function removeRow(index) {
    setSaved(false)
    setRows((current) => current.filter((_, position) => position !== index))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaved(false)
    setSaving(true)

    const result = await saveFeatures(
      rows.map((row) => ({ title: row.title, text: row.text }))
    )

    setSaving(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    setSaved(true)
    router.refresh()
  }

  return (
    <form className="custom-form" onSubmit={handleSubmit}>
      {rows.length ? (
        <div className="feature-rows">
          {rows.map((row, index) => (
            <div className="feature-row" key={row.key}>
              <div className="feature-row-fields">
                <input
                  className="product-input"
                  type="text"
                  value={row.title}
                  onChange={(event) => updateRow(index, 'title', event.target.value)}
                  placeholder="Free delivery"
                  maxLength={40}
                  aria-label={`Feature ${index + 1} title`}
                />
                <input
                  className="product-input"
                  type="text"
                  value={row.text}
                  onChange={(event) => updateRow(index, 'text', event.target.value)}
                  placeholder="On orders over 2,000 (optional)"
                  maxLength={120}
                  aria-label={`Feature ${index + 1} text`}
                />
              </div>
              <button
                className="feature-remove"
                type="button"
                onClick={() => removeRow(index)}
                aria-label="Remove feature"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="custom-empty">
          No features yet. Add one, for example &quot;Cash on delivery&quot;.
        </p>
      )}

      <div className="custom-actions">
        <button
          className="dash-button"
          type="button"
          onClick={addRow}
          disabled={rows.length >= MAX_FEATURES}
        >
          + Add feature
        </button>
        <button className="product-save" type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save features'}
        </button>
      </div>

      {error ? <p className="store-form-error">{error}</p> : null}
      {saved ? <p className="settings-saved">Saved. The home page is updated.</p> : null}
    </form>
  )
}
