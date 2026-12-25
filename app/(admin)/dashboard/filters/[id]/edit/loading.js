import {
  DashHeaderSkeleton,
  FormSkeleton,
} from '../../../../../../admin/Shimmer/DashboardShimmer'
import '../../../../../../admin/Filters/Filters.css'

export default function EditFilterLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <FormSkeleton fields={2} />
    </>
  )
}
