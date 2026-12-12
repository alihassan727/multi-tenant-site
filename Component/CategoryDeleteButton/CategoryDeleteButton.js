'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { deleteCategory } from '../../backend/category/delete-category'

// Deletes one category after the user confirms.
// Products stay; they only lose the category.
export default function CategoryDeleteButton({ id }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function handleClick() {
    if (
      !window.confirm(
        'Delete this category? Products in it stay, they just lose the category.'
      )
    ) {
      return
    }

    setBusy(true)
    const result = await deleteCategory(id)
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
