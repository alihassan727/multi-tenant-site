import {
  DashHeaderSkeleton,
  ListSkeleton,
} from '../../../../admin/Shimmer/DashboardShimmer'
import '../../../../admin/Filters/Filters.css'

export default function FiltersLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <ListSkeleton rows={3} />
    </>
  )
}
