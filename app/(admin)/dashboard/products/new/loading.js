import {
  DashHeaderSkeleton,
  FormSkeleton,
} from '../../../../../admin/Shimmer/DashboardShimmer'
import '../../../../../admin/Products/Products.css'

export default function NewProductLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <FormSkeleton fields={5} />
    </>
  )
}
