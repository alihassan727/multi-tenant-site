import {
  DashHeaderSkeleton,
  FormSkeleton,
} from '../../../../admin/Shimmer/DashboardShimmer'
import '../../../../admin/Settings/StoreSettingsForm.css'

export default function SettingsLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <FormSkeleton fields={4} />
    </>
  )
}
