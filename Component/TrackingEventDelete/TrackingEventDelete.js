'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { deleteTrackingEvent } from '../../backend/order/delete-tracking-event'

// Small remove button for a wrong timeline entry. Admin side only.
export default function TrackingEventDelete({ id }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleClick() {
    setError('')
    setBusy(true)

    const result = await deleteTrackingEvent(id)
    setBusy(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    router.refresh()
  }

  return (
    <div className="otl-remove-row">
      <button
        className="otl-remove"
        type="button"
        onClick={handleClick}
        disabled={busy}
      >
        {busy ? 'Removing...' : 'Remove update'}
      </button>
      {error ? <span className="otl-remove-error">{error}</span> : null}
    </div>
  )
}
