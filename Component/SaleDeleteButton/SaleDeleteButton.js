'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { deleteSale } from '../../backend/sale/delete-sale'

// Deletes one sale after the user confirms.
export default function SaleDeleteButton({ id }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function handleClick() {
    if (!window.confirm('Delete this sale? It will disappear from the home page.')) {
      return
    }

    setBusy(true)
    const result = await deleteSale(id)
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
      className="sales-delete"
      onClick={handleClick}
      disabled={busy}
    >
      {busy ? 'Deleting...' : 'Delete'}
    </button>
  )
}
