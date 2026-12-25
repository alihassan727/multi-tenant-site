import {
  DashHeaderSkeleton,
  FormSkeleton,
} from '../../../../admin/Shimmer/DashboardShimmer'
import '../../../../admin/Customize/Customize.css'

export default function CustomizeLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <FormSkeleton fields={2} />
    </>
  )
}
