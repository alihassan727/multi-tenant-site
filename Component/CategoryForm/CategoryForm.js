'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createCategory } from '../../backend/category/create-category'
import { updateCategory } from '../../backend/category/update-category'
import ImagePicker from '../ImagePicker/ImagePicker'

// One form for both jobs: add a category, or rename an existing one.
export default function CategoryForm({ category = null }) {
  const router = useRouter()
  const editing = Boolean(category)

  const [name, setName] = useState(category ? category.name : '')
  const [featured, setFeatured] = useState(
    category ? Boolean(category.featured) : false
  )
  const [featuredImageUrl, setFeaturedImageUrl] = useState(
    category ? category.featuredImageUrl || '' : ''
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)

    const payload = { name, featured, featuredImageUrl }

    const result = editing
      ? await updateCategory(category.id, payload)
      : await createCategory(payload)

    setSaving(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    // A new category stays on the list page; a rename goes back to the list.
    router.push('/dashboard/categories')
    router.refresh()
  }

  return (
    <form className="cat-form" onSubmit={handleSubmit}>
      <div className="cat-field">
        <label className="cat-label" htmlFor="categoryName">
          Category name
        </label>
        <input
          id="categoryName"
          className="cat-input"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="For example: Shoes, Phones, Shirts"
          maxLength={40}
          required
        />
      </div>

      <label className="cat-check">
        <input
          type="checkbox"
          checked={featured}
          onChange={(event) => setFeatured(event.target.checked)}
        />
        <span>Show this category on the home page</span>
      </label>

      {featured ? (
        <div className="cat-image">
          <ImagePicker
            label="Category card image (optional)"
            value={featuredImageUrl}
            onChange={setFeaturedImageUrl}
            hint="Shown on the category card on your home page."
          />
        </div>
      ) : null}

      {error ? <p className="cat-error">{error}</p> : null}

      <div className="cat-actions">
        <button className="cat-save" type="submit" disabled={saving}>
          {saving ? 'Saving...' : editing ? 'Save name' : 'Add category'}
        </button>
        <Link className="dash-button" href="/dashboard/categories">
          Cancel
        </Link>
      </div>
    </form>
  )
}
