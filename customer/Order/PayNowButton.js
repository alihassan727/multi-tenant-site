'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { startSafepayCheckout } from '../../backend/payment/start-safepay-checkout'

// Opens the Safepay hosted checkout for an unpaid Safepay order.
export default function PayNowButton({ storeSlug, orderId, token }) {
  const [loading, setLoading] = useState(false)

  async function handleClick() {
    if (loading) return
    setLoading(true)

    const result = await startSafepayCheckout(storeSlug, orderId, token || '')
    if (!result || !result.ok || !result.checkoutUrl) {
      setLoading(false)
      toast.error((result && result.error) || 'Could not start the payment. Please try again.')
      return
    }

    window.location.href = result.checkoutUrl
  }

  return (
    <button
      type="button"
      className="sfo-pay-btn"
      onClick={handleClick}
      disabled={loading}
    >
      {loading ? 'Opening Safepay...' : 'Pay now with Safepay'}
    </button>
  )
}
