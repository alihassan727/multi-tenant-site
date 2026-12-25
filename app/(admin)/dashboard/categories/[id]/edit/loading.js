import {
  DashHeaderSkeleton,
  FormSkeleton,
} from '../../../../../../admin/Shimmer/DashboardShimmer'
import '../../../../../../admin/Categories/Categories.css'

export default function EditCategoryLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <FormSkeleton fields={1} />
    </>
  )
}
