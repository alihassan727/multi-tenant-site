import {
  DashHeaderSkeleton,
  StatsSkeleton,
  OrdersCardSkeleton,
} from '../../../../admin/Shimmer/DashboardShimmer'
import '../../../../admin/Overview/Overview.css'

// Analytics loading state: header, summary cards, then one big card.
export default function AnalyticsLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <StatsSkeleton />
      <OrdersCardSkeleton />
    </>
  )
}
