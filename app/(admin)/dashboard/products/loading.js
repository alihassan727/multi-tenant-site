import {
  DashHeaderSkeleton,
  TableSkeleton,
} from '../../../../admin/Shimmer/DashboardShimmer'
import '../../../../admin/Products/Products.css'

export default function ProductsLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <TableSkeleton rows={5} chips={4} />
    </>
  )
}
