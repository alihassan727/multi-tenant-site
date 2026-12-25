import {
  DashHeaderSkeleton,
  FormSkeleton,
} from '../../../../../../admin/Shimmer/DashboardShimmer'
import '../../../../../../admin/Ads/Ads.css'

export default function EditAdLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <FormSkeleton fields={3} />
    </>
  )
}
