import {
  DashHeaderSkeleton,
  FormSkeleton,
} from '../../../../../../admin/Shimmer/DashboardShimmer'
import '../../../../../../admin/Products/Products.css'

export default function EditProductLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <FormSkeleton fields={5} />
    </>
  )
}
