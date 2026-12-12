import Link from 'next/link'
import StoreLogo from '../../Component/StoreLogo/StoreLogo'
import OverviewStats from '../../Component/OverviewStats/OverviewStats'
import { requireStore } from '../../backend/store/require-store'
import { getOverview } from '../../backend/dashboard/get-overview'
import '../../Component-CSS/StoreLogo.css'
import '../../Component-CSS/Overview.css'

export const metadata = {
  title: 'Overview',
}

export default async function DashboardOverviewPage() {
  const { user, store } = await requireStore()

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || ''

  // Numbers of this store only: the helper filters by storeId.
  const stats = await getOverview(store.id)

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Overview</h1>
        <p className="dash-sub">This is your store at a glance.</p>
      </header>

      <OverviewStats stats={stats} />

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
