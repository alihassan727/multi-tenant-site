'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { updateStock } from '../../backend/inventory/update-stock'

// Small inline form: type the stock of one product and save it.
export default function StockUpdateForm({ id, stock }) {
  const router = useRouter()
  const [value, setValue] = useState(String(stock))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)

    const result = await updateStock(id, value)
    setBusy(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    // The list is sorted by stock, so refresh it after the save.
    router.refresh()
  }

  return (
    <form className="stock-form" onSubmit={handleSubmit}>
      <input
        className="product-input stock-input"
        type="number"
        min="0"
        step="1"
        value={value}
        aria-label="Stock"
        onChange={(event) => setValue(event.target.value)}
      />
      <button className="stock-save" type="submit" disabled={busy}>
        {busy ? 'Saving...' : 'Save'}
      </button>
      {error ? <p className="stock-error">{error}</p> : null}
    </form>
  )
}
