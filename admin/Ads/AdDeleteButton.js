'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { deleteAd } from '../../backend/ad/delete-ad'

// Deletes one advertisement after the user confirms.
export default function AdDeleteButton({ id }) {
  const router = useRouter()
  const buttonRef = useRef(null)
  const [busy, setBusy] = useState(false)

  async function handleClick() {
    if (!window.confirm('Delete this advertisement?')) return

    // Optimistic UI: hide the row at once; bring it back only on error.
    const row = buttonRef.current ? buttonRef.current.closest('tr, li') : null
    if (row) row.classList.add('is-optimistic-hidden')
    setBusy(true)
    const result = await deleteAd(id)

    if (!result.ok) {
      if (row) row.classList.remove('is-optimistic-hidden')
      setBusy(false)
      toast.error(result.error)
      return
    }

    toast.success('Advertisement deleted.')
    router.refresh()
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      className="ads-delete"
      onClick={handleClick}
      disabled={busy}
    >
      {busy ? 'Deleting...' : 'Delete'}
    </button>
  )
}
