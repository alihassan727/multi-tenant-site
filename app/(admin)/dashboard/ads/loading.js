import {
  DashHeaderSkeleton,
  ListSkeleton,
} from '../../../../admin/Shimmer/DashboardShimmer'
import '../../../../admin/Ads/Ads.css'

export default function AdsLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <ListSkeleton rows={3} />
    </>
  )
}
