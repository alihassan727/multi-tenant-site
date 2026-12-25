import {
  DashHeaderSkeleton,
  FormSkeleton,
} from '../../../../../admin/Shimmer/DashboardShimmer'
import '../../../../../admin/Ads/Ads.css'

export default function NewAdLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <FormSkeleton fields={3} />
    </>
  )
}
