import {
  DashHeaderSkeleton,
  InventoryAlertsSkeleton,
  InventoryTableSkeleton,
  StockHistorySkeleton,
} from '../../../../admin/Shimmer/DashboardShimmer'
import '../../../../admin/Inventory/Inventory.css'
import '../../../../admin/Products/Products.css'

export default function InventoryLoading() {
  return (
    <>
      <DashHeaderSkeleton />
      <InventoryAlertsSkeleton />
      <InventoryTableSkeleton />
      <StockHistorySkeleton />
    </>
  )
}
