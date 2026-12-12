import Link from 'next/link'
import StoreLogo from '../StoreLogo/StoreLogo'
import { getCurrentCustomer } from '../../backend/customer/get-current-customer'
import CartLink from '../Cart/CartLink'
import '../../Component-CSS/StorefrontNav.css'

// Top bar of the customer website. Same on every storefront page.
// Shows a Login or Account link depending on the customer session.
export default async function StorefrontNav({ store }) {
  const base = `/store/${store.slug}`
  const customer = await getCurrentCustomer(store.id)

  // An image logo sits next to the name. A text logo IS the name, so we
  // show the name only once and never two marks side by side.
  const hasImageLogo = store.logoType === 'IMAGE' && Boolean(store.logoImageUrl)

  return (
    <header className="sf-nav">
      <Link className="sf-nav-brand" href={base}>
        {hasImageLogo ? <StoreLogo store={store} size={28} /> : null}
        <span className="sf-nav-name">{store.name}</span>
      </Link>

      <nav className="sf-nav-links">
        <Link className="sf-nav-link" href={base}>
          Home
        </Link>
        <Link className="sf-nav-link" href={`${base}/products`}>
          Products
        </Link>
        <CartLink storeSlug={store.slug} />
        {customer ? (
          <Link className="sf-nav-link" href={`${base}/account`}>
            Account
          </Link>
        ) : (
          <Link className="sf-nav-link" href={`${base}/login`}>
            Login
          </Link>
        )}
      </nav>
    </header>
  )
}
