'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createProduct } from '../../backend/product/create-product'
import { updateProduct } from '../../backend/product/update-product'
import ProductImages from '../ProductImages/ProductImages'
import ProductOptions from '../ProductOptions/ProductOptions'
import FilterPick from '../FilterPick/FilterPick'

// Turns saved options into the shape the editor uses.
function toEditorOptions(product) {
  if (!product || !Array.isArray(product.options)) return []

  return product.options.map((option) => ({
    key: crypto.randomUUID(),
    name: option.name,
    values: [...option.values],
  }))
}

// One form for both jobs: add a product, or edit an existing product.
// The price is typed in normal units and sent in paisa.
export default function ProductForm({ product = null, categories = [], filters = [] }) {
  const router = useRouter()
  const editing = Boolean(product)

  const [name, setName] = useState(product ? product.name : '')
  const [price, setPrice] = useState(product ? String(product.price / 100) : '')
  const [stock, setStock] = useState(product ? String(product.stock) : '0')
  const [description, setDescription] = useState(
    product && product.description ? product.description : ''
  )
  const [images, setImages] = useState(
    product && Array.isArray(product.images) ? product.images : []
  )
  const [options, setOptions] = useState(() => toEditorOptions(product))
  const [categoryId, setCategoryId] = useState(
    product && product.categoryId ? product.categoryId : ''
  )
  const [filterValueIds, setFilterValueIds] = useState(
    product && Array.isArray(product.filterValueIds) ? product.filterValueIds : []
  )
  const [isActive, setIsActive] = useState(product ? product.isActive : true)

  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const priceNumber = Number(price)
    if (!price.trim() || !Number.isFinite(priceNumber) || priceNumber < 0) {
      setError('Enter a price, for example 1200 or 1200.50.')
      return
    }

    const stockNumber = Number(stock)
    if (!Number.isInteger(stockNumber) || stockNumber < 0) {
      setError('Stock must be a whole number, zero or more.')
      return
    }

    const payload = {
      name,
      description,
      images,
      // Only the fields the server needs: the local key stays here.
      options: options.map((option) => ({
        name: option.name,
        values: option.values,
      })),
      price: Math.round(priceNumber * 100),
      stock: stockNumber,
      // Empty string means no category.
      categoryId: categoryId || null,
      // Chosen filter values, checked again on the server.
      filterValueIds,
      isActive,
    }

    setSaving(true)

    const result = editing
      ? await updateProduct(product.id, payload)
      : await createProduct(payload)

    setSaving(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    // Edit saves go back to the product page; a new product goes to the list.
    if (editing) {
      router.push(`/dashboard/products/${product.id}`)
    } else {
      router.push('/dashboard/products')
    }
    router.refresh()
  }

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <div className="product-field">
        <label className="product-label" htmlFor="productName">
          Product name
        </label>
        <input
          id="productName"
          className="product-input"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="For example: Wireless headphones"
          maxLength={80}
          required
        />
      </div>

      <div className="product-row">
        <div className="product-field">
          <label className="product-label" htmlFor="productPrice">
            Price
          </label>
          <input
            id="productPrice"
            className="product-input"
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="1200"
            required
          />
          <p className="product-hint">You can use decimals, like 1200.50.</p>
        </div>

        <div className="product-field">
          <label className="product-label" htmlFor="productStock">
            Stock
          </label>
          <input
            id="productStock"
            className="product-input"
            type="number"
            min="0"
            step="1"
            value={stock}
            onChange={(event) => setStock(event.target.value)}
            required
          />
          <p className="product-hint">How many items you have.</p>
        </div>
      </div>

      <div className="product-field">
        <label className="product-label" htmlFor="productDescription">
          Description <span className="product-optional">(optional)</span>
        </label>
        <textarea
          id="productDescription"
          className="product-textarea"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What is it? Add size, material, colour, or other useful details."
          rows={3}
          maxLength={500}
        />
      </div>

      <div className="product-field">
        <label className="product-label" htmlFor="productCategory">
          Category <span className="product-optional">(optional)</span>
        </label>
        <select
          id="productCategory"
          className="product-input"
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
        >
          <option value="">No category</option>
          {categories.map((category) => (
            <option value={category.id} key={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <p className="product-hint">
          You can rename or add categories on the Categories page.
        </p>
      </div>

      <FilterPick
        filters={filters}
        value={filterValueIds}
        onChange={setFilterValueIds}
      />

      <ProductImages images={images} onChange={setImages} />

      <ProductOptions options={options} onChange={setOptions} />

      <label className="product-check">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(event) => setIsActive(event.target.checked)}
        />
        <span>Show this product on the storefront</span>
      </label>

      {error ? <p className="store-form-error">{error}</p> : null}

      <div className="product-actions">
        <button className="product-save" type="submit" disabled={saving}>
          {saving ? 'Saving...' : editing ? 'Save changes' : 'Add product'}
        </button>
        <Link className="dash-button" href="/dashboard/products">
          Cancel
        </Link>
      </div>
    </form>
  )
}
