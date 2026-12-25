import {
  DashHeaderSkeleton,
  FormSkeleton,
} from '../../../../../admin/Shimmer/DashboardShimmer'
import '../../../../../admin/Products/Products.css'

export default function ProductDetailLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <FormSkeleton fields={4} />
    </>
  )
}
