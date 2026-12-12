import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getStoreBySlug } from '../../../../backend/store/get-store-by-slug'
import { getCurrentCustomer } from '../../../../backend/customer/get-current-customer'
import StorefrontNav from '../../../../Component/StorefrontNav/StorefrontNav'
import CustomerAccountNav from '../../../../Component/CustomerAccountNav/CustomerAccountNav'
import '../../../../Component-CSS/Storefront.css'
import '../../../../Component-CSS/StorefrontNav.css'
import '../../../../Component-CSS/CustomerAccount.css'
import '../../../../Component-CSS/CustomerDashboard.css'

// Shell of the customer account dashboard: store nav on top, side menu below.
// Logged-out visitors get a short login message instead of the dashboard.
export default async function CustomerAccountLayout({ children, params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  const customer = await getCurrentCustomer(store.id)
  const base = `/store/${store.slug}`

  return (
    <main className="storefront">
      <div className="storefront-shell caccount-shell">
        <StorefrontNav store={store} />

        {customer ? (
          <div className="cdash">
            <CustomerAccountNav storeSlug={store.slug} />
            <div className="cdash-main">{children}</div>
          </div>
        ) : (
          <div className="cdash-card">
            <h1 className="cdash-title">My account</h1>
            <p className="cdash-text">
              You are not logged in.{' '}
              <Link className="cdash-link" href={`${base}/login`}>
                Login
              </Link>{' '}
              or{' '}
              <Link className="cdash-link" href={`${base}/signup`}>
                create an account
              </Link>
              .
            </p>
          </div>
        )}
      </div>
    </main>
  )
}
