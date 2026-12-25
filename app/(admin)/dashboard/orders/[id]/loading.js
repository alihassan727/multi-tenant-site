import {
  DashHeaderSkeleton,
  FormSkeleton,
} from '../../../../../admin/Shimmer/DashboardShimmer'
import '../../../../../admin/Orders/Orders.css'

export default function OrderDetailLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <FormSkeleton fields={4} />
    </>
  )
}
