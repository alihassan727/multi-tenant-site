'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { getOrderPaymentStatus } from '../../backend/payment/get-order-payment-status'

const INTERVAL_MS = 3000
const MAX_CHECKS = 40 // about 2 minutes

// Checks the order's payment status from the server until the webhook has
// marked it paid or failed, or the order is cancelled. It never marks the
// order paid by itself. The visible text sits on the order page.
export default function PaymentPoller({
  storeSlug,
  orderId,
  token,
  initialStatus,
  initialOrderStatus,
}) {
  const router = useRouter()
  const lastStatus = useRef(initialStatus)
  const lastOrderStatus = useRef(initialOrderStatus || '')

  useEffect(() => {
    if (initialStatus === 'PAID' || initialOrderStatus === 'CANCELLED') return

    let active = true
    let checks = 0
    let timer = null

    function stop() {
      active = false
      if (timer) clearInterval(timer)
    }

    async function check() {
      checks += 1
      if (checks > MAX_CHECKS) {
        stop()
        return
      }

      const result = await getOrderPaymentStatus(storeSlug, orderId, token || '')
      if (!active || !result || !result.ok) return

      if (result.status === 'CANCELLED' && lastOrderStatus.current !== 'CANCELLED') {
        lastOrderStatus.current = 'CANCELLED'
        stop()
        router.refresh()
        return
      }

      if (result.paymentStatus !== lastStatus.current) {
        lastStatus.current = result.paymentStatus
        if (result.paymentStatus === 'PAID') {
          toast.success('Payment received. Thank you!')
          stop()
          router.refresh()
        } else if (result.paymentStatus === 'FAILED') {
          toast.error('Payment failed. You can try again.')
          router.refresh()
        }
      }
    }

    timer = setInterval(check, INTERVAL_MS)
    return () => stop()
  }, [storeSlug, orderId, token, initialStatus, initialOrderStatus, router])

  return null
}
