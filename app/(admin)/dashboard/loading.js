import {
  DashHeaderSkeleton,
  StatsSkeleton,
  OrdersCardSkeleton,
} from '../../../admin/Shimmer/DashboardShimmer'
import '../../../admin/Overview/Overview.css'

// Overview loading state: header, number cards, then recent orders.
export default function DashboardLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <StatsSkeleton />
      <OrdersCardSkeleton />
    </>
  )
}
