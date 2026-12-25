'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { deleteFilter } from '../../backend/filter/delete-filter'

// Deletes one filter after the user confirms.
// Products stay; they only lose these filter values.
export default function FilterDeleteButton({ id }) {
  const router = useRouter()
  const buttonRef = useRef(null)
  const [busy, setBusy] = useState(false)

  async function handleClick() {
    if (
      !window.confirm(
        'Delete this filter? Products stay, they just lose these filter values.'
      )
    ) {
      return
    }

    // Optimistic UI: hide the row at once; bring it back only on error.
    const row = buttonRef.current ? buttonRef.current.closest('tr, li') : null
    if (row) row.classList.add('is-optimistic-hidden')
    setBusy(true)
    const result = await deleteFilter(id)

    if (!result.ok) {
      if (row) row.classList.remove('is-optimistic-hidden')
      setBusy(false)
      toast.error(result.error)
      return
    }

    toast.success('Filter deleted.')
    router.refresh()
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      className="cat-delete"
      onClick={handleClick}
      disabled={busy}
    >
      {busy ? 'Deleting...' : 'Delete'}
    </button>
  )
}
