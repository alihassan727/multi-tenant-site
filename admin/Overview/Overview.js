import { Suspense } from 'react'
import Link from 'next/link'
import StoreLogo from '../../shared/StoreLogo/StoreLogo'
import LazyRecentOrders from './LazyRecentOrders'
import { StatCard } from './OverviewStats'
import { StatCardSkeleton } from '../Shimmer/DashboardShimmer'
import { requireStore } from '../../backend/store/require-store'
import {
  getRevenue,
  getOrderCount,
  getTodaySales,
  getPendingOrders,
  getProductCount,
} from '../../backend/dashboard/get-overview'
import { formatPrice } from '../../backend/product/format-price'
import '../../shared/StoreLogo/StoreLogo.css'
import './Overview.css'

// One small async card per number. Each card has its own Suspense and
// shimmer, so a slow or failed query never holds the other cards.

async function RevenueCard({ storeId }) {
  const result = await getRevenue(storeId)
  if (!result.ok) {
    return (
      <StatCard
        label="Total revenue"
        value="—"
        hint="Could not load"
        error
      />
    )
  }
  return <StatCard label="Total revenue" value={formatPrice(result.data)} />
}

async function OrderCountCard({ storeId }) {
  const result = await getOrderCount(storeId)
  if (!result.ok) {
    return (
      <StatCard label="Total orders" value="—" hint="Could not load" error />
    )
  }
  return <StatCard label="Total orders" value={result.data} />
}

async function TodaySalesCard({ storeId }) {
  const result = await getTodaySales(storeId)
  if (!result.ok) {
    return (
      <StatCard
        label="Today's sales"
        value="—"
        hint="Could not load"
        error
      />
    )
  }

  const { total, orders } = result.data
  return (
    <StatCard
      label="Today's sales"
      value={formatPrice(total)}
      hint={orders === 1 ? '1 order today' : `${orders} orders today`}
    />
  )
}

async function PendingOrdersCard({ storeId }) {
  const result = await getPendingOrders(storeId)
  if (!result.ok) {
    return (
      <StatCard
        label="Pending orders"
        value="—"
        hint="Could not load"
        error
      />
    )
  }
  return (
    <StatCard
      label="Pending orders"
      value={result.data}
      hint={result.data ? 'Need your action' : 'All done'}
    />
  )
}

async function ProductCountCard({ storeId }) {
  const result = await getProductCount(storeId)
  if (!result.ok) {
    return <StatCard label="Products" value="—" hint="Could not load" error />
  }
  return <StatCard label="Products" value={result.data} />
}

export default async function DashboardOverviewPage() {
  const { user, store } = await requireStore()

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || ''

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Overview</h1>
        <p className="dash-sub">This is your store at a glance.</p>
      </header>

      <div className="ov-stats">
        <Suspense fallback={<StatCardSkeleton />}>
          <RevenueCard storeId={store.id} />
        </Suspense>
        <Suspense fallback={<StatCardSkeleton />}>
          <OrderCountCard storeId={store.id} />
        </Suspense>
        <Suspense fallback={<StatCardSkeleton />}>
          <TodaySalesCard storeId={store.id} />
        </Suspense>
        <Suspense fallback={<StatCardSkeleton />}>
          <PendingOrdersCard storeId={store.id} />
        </Suspense>
        <Suspense fallback={<StatCardSkeleton />}>
          <ProductCountCard storeId={store.id} />
        </Suspense>
      </div>

      {/* Below the stats: loads when the user scrolls near it. */}
      <LazyRecentOrders />

      <section className="dash-card ov-store">
        <div className="dash-store">
          <StoreLogo store={store} size={64} />
          <div className="dash-store-body">
            <h2 className="dash-store-name">{store.name}</h2>
            <p className="dash-store-address">
              {store.slug}.{rootDomain}
            </p>
            <p className="dash-store-email">Owner: {user.email}</p>
          </div>
        </div>

        {store.description ? (
          <p className="dash-description">{store.description}</p>
        ) : null}

        <div className="dash-actions">
          <Link
            className="dash-button dash-button-primary"
            href={`/store/${store.slug}`}
            target="_blank"
          >
            View storefront
          </Link>
          <Link className="dash-button" href="/dashboard/settings">
            Store settings
          </Link>
        </div>
      </section>
    </>
  )
}
