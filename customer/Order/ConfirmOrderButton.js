'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { confirmCodOrder } from '../../backend/order/confirm-cod-order'

// Confirms a COD order from its email link, then opens the order page.
export default function ConfirmOrderButton({ storeSlug, token, orderUrl }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleClick() {
    if (loading) return
    setLoading(true)

    const result = await confirmCodOrder(storeSlug, token)
    if (!result || !result.ok) {
      setLoading(false)
      toast.error((result && result.error) || 'Could not confirm the order. Please try again.')
      router.refresh()
      return
    }

    toast.success('Order confirmed.')
    router.push(orderUrl)
    router.refresh()
  }

  return (
    <button
      type="button"
      className="sfo-pay-btn"
      onClick={handleClick}
      disabled={loading}
    >
      {loading ? 'Confirming...' : 'Confirm Order'}
    </button>
  )
}
