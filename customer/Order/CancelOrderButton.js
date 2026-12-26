'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { cancelOrder } from '../../backend/order/cancel-order'

export default function CancelOrderButton({ storeSlug, orderId, token, minutesLeft }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleClick() {
    if (loading) return
    setLoading(true)
    const result = await cancelOrder(storeSlug, orderId, token || '')
    setLoading(false)
    if (!result || !result.ok) {
      toast.error((result && result.error) || 'Could not cancel the order.')
      return
    }
    toast.success('Order cancelled.')
    router.refresh()
  }

  return (
    <div className="sfo-cancel">
      <p className="sfo-cancel-note">
        You can still cancel this order for {minutesLeft} more minute
        {minutesLeft === 1 ? '' : 's'}.
      </p>
      <button
        type="button"
        className="sfo-cancel-btn"
        onClick={handleClick}
        disabled={loading}
      >
        {loading ? 'Cancelling...' : 'Cancel order'}
      </button>
    </div>
  )
}