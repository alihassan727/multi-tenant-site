'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { deleteFilter } from '../../backend/filter/delete-filter'

// Deletes one filter after the user confirms.
// Products stay; they only lose these filter tags.
export default function FilterDeleteButton({ id }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function handleClick() {
    if (
      !window.confirm(
        'Delete this filter? Products stay, they just lose these filter values.'
      )
    ) {
      return
    }

    setBusy(true)
    const result = await deleteFilter(id)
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
      className="cat-delete"
      onClick={handleClick}
      disabled={busy}
    >
      {busy ? 'Deleting...' : 'Delete'}
    </button>
  )
}
