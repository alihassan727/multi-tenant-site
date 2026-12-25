import {
  DashHeaderSkeleton,
  TableSkeleton,
} from '../../../../admin/Shimmer/DashboardShimmer'
import '../../../../admin/Orders/Orders.css'

export default function OrdersLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <TableSkeleton rows={6} chips={6} action={false} />
    </>
  )
}
