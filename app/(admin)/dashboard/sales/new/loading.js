import {
  DashHeaderSkeleton,
  FormSkeleton,
} from '../../../../../admin/Shimmer/DashboardShimmer'
import '../../../../../admin/Sales/Sales.css'

export default function NewSaleLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <FormSkeleton fields={4} />
    </>
  )
}
