import {
  DashHeaderSkeleton,
  ListSkeleton,
} from '../../../../admin/Shimmer/DashboardShimmer'
import '../../../../admin/Sales/Sales.css'

export default function SalesLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <ListSkeleton rows={3} />
    </>
  )
}
