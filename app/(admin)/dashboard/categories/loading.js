import {
  DashHeaderSkeleton,
  FormSkeleton,
  ListSkeleton,
} from '../../../../admin/Shimmer/DashboardShimmer'
import '../../../../admin/Categories/Categories.css'

export default function CategoriesLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <div className="skeleton-stack">
        <FormSkeleton fields={2} />
        <ListSkeleton rows={3} action={false} />
      </div>
    </>
  )
}
