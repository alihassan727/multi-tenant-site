'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { deleteAd } from '../../backend/ad/delete-ad'

// Deletes one advertisement after the user confirms.
export default function AdDeleteButton({ id }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function handleClick() {
    if (!window.confirm('Delete this advertisement?')) return

    setBusy(true)
    const result = await deleteAd(id)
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
      className="ads-delete"
      onClick={handleClick}
      disabled={busy}
    >
      {busy ? 'Deleting...' : 'Delete'}
    </button>
  )
}
