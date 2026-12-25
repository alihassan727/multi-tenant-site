'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { deleteCategory } from '../../backend/category/delete-category'

// Deletes one category after the user confirms.
// Products stay; they only lose the category.
export default function CategoryDeleteButton({ id }) {
  const router = useRouter()
  const buttonRef = useRef(null)
  const [busy, setBusy] = useState(false)

  async function handleClick() {
    if (
      !window.confirm(
        'Delete this category? Products in it stay, they just lose the category.'
      )
    ) {
      return
    }

    // Optimistic UI: hide the row at once; bring it back only on error.
    const row = buttonRef.current ? buttonRef.current.closest('tr, li') : null
    if (row) row.classList.add('is-optimistic-hidden')
    setBusy(true)
    const result = await deleteCategory(id)

    if (!result.ok) {
      if (row) row.classList.remove('is-optimistic-hidden')
      setBusy(false)
      toast.error(result.error)
      return
    }

    toast.success('Category deleted.')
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
