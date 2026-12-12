'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createFilter } from '../../backend/filter/create-filter'
import { updateFilter } from '../../backend/filter/update-filter'

// One form for both jobs: add a filter, or change its name and values.
export default function FilterForm({ filter = null }) {
  const router = useRouter()
  const editing = Boolean(filter)

  const [name, setName] = useState(filter ? filter.name : '')
  const [values, setValues] = useState(
    filter ? filter.values.map((item) => item.label) : []
  )
  const [draft, setDraft] = useState('')

  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function addValue() {
    const value = draft.trim()
    if (!value) return
    if (values.some((item) => item.toLowerCase() === value.toLowerCase())) {
      setDraft('')
      return
    }

    setValues([...values, value])
    setDraft('')
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      addValue()
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    // An unfinished value in the box is still used: no typing gets lost.
    const finalValues = [...values]
    if (draft.trim() && !finalValues.some(
      (item) => item.toLowerCase() === draft.trim().toLowerCase()
    )) {
      finalValues.push(draft.trim())
    }

    if (!finalValues.length) {
      setError('Add at least one value, for example M, L or Red.')
      return
    }

    setSaving(true)

    const result = editing
      ? await updateFilter(filter.id, { name, values: finalValues })
      : await createFilter({ name, values: finalValues })

    setSaving(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    router.push('/dashboard/filters')
    router.refresh()
  }

  return (
    <form className="cat-form" onSubmit={handleSubmit}>
      <div className="cat-field">
        <label className="cat-label" htmlFor="filterName">
          Filter name
        </label>
        <input
          id="filterName"
          className="cat-input"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="For example Size, Colour, Brand"
          maxLength={30}
          required
        />
      </div>

      <div className="cat-field">
        <span className="cat-label">Values</span>

        <div className="filter-values">
          {values.map((value, index) => (
            <span className="filter-value" key={value}>
              {value}
              <button
                className="filter-value-x"
                type="button"
                onClick={() =>
                  setValues(values.filter((_, position) => position !== index))
                }
                aria-label={`Remove ${value}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>

        <div className="filter-add-row">
          <input
            className="cat-input"
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add a value, then press Enter"
            maxLength={40}
          />
          <button className="cat-save" type="button" onClick={addValue}>
            Add
          </button>
        </div>
        <p className="product-hint">
          {editing
            ? 'Saving replaces the value list. A removed value also leaves its products.'
            : 'Example: Size with S, M, L. You can add more later.'}
        </p>
      </div>

      {error ? <p className="cat-error">{error}</p> : null}

      <div className="cat-actions">
        <button className="cat-save" type="submit" disabled={saving}>
          {saving ? 'Saving...' : editing ? 'Save filter' : 'Add filter'}
        </button>
        <Link className="dash-button" href="/dashboard/filters">
          Cancel
        </Link>
      </div>
    </form>
  )
}
