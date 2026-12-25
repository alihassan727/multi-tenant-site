'use client'

import { useEffect, useRef, useState } from 'react'
import { loadRecentOrders } from '../../backend/dashboard/load-recent-orders'
import {
  RecentOrdersCard,
  RecentOrdersError,
} from './OverviewStats'
import { OrdersCardSkeleton } from '../Shimmer/DashboardShimmer'

// Recent orders sit under the stats. They load only when the user scrolls
// near them, so the first screen stays fast. The shimmer has the same size
// as the real card.
export default function LazyRecentOrders() {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  const [result, setResult] = useState(null)

  // Watch the spot. Load when it comes into view.
  useEffect(() => {
    const node = ref.current
    if (!node || visible) return

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect()
          setVisible(true)
        }
      },
      { rootMargin: '0px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [visible])

  // Fetch once, after the card is in view.
  useEffect(() => {
    if (!visible) return

    let active = true

    loadRecentOrders()
      .then((response) => {
        if (active) setResult(response)
      })
      .catch(() => {
        if (active) setResult({ ok: false, data: null })
      })

    return () => {
      active = false
    }
  }, [visible])

  return (
    <div ref={ref} aria-busy={result === null}>
      {result === null ? (
        <OrdersCardSkeleton />
      ) : result.ok ? (
        <RecentOrdersCard orders={result.data} />
      ) : (
        <RecentOrdersError />
      )}
    </div>
  )
}
