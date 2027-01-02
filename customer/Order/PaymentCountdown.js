'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

// Counts down the 15 minute payment window. At zero it refreshes the page,
// so the server checks the window and cancels the order if it is still unpaid.
export default function PaymentCountdown({ expiresAt }) {
  const router = useRouter()
  const [remainingMs, setRemainingMs] = useState(null)
  const refreshed = useRef(false)

  useEffect(() => {
    const endMs = new Date(expiresAt).getTime()
    if (!Number.isFinite(endMs)) return

    function update() {
      const left = endMs - Date.now()
      setRemainingMs(left > 0 ? left : 0)
      if (left <= 0 && !refreshed.current) {
        refreshed.current = true
        router.refresh()
      }
    }

    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [expiresAt, router])

  if (remainingMs === null) {
    return <p className="sfo-pay-countdown">Time left to pay: ...</p>
  }
  if (remainingMs <= 0) {
    return <p className="sfo-pay-countdown">Payment window expired.</p>
  }

  const totalSeconds = Math.ceil(remainingMs / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  return (
    <p className="sfo-pay-countdown">
      Time left to pay: {minutes}:{String(seconds).padStart(2, '0')}
    </p>
  )
}
