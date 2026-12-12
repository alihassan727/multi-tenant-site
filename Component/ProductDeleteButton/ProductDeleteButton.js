'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { deleteProduct } from '../../backend/product/delete-product'

// Deletes one product after the user confirms.
export default function ProductDeleteButton({ id }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function handleClick() {
    if (!window.confirm('Delete this product? This cannot be undone.')) return

    setBusy(true)
    const result = await deleteProduct(id)
    setBusy(false)

    if (!result.ok) {
      window.alert(result.error)
      return
    }

    router.refresh()
  }

  return (
    <button
      type="button"
      className="products-delete"
      onClick={handleClick}
      disabled={busy}
    >
      {busy ? 'Deleting...' : 'Delete'}
    </button>
  )
}
