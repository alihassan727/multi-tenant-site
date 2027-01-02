import Link from 'next/link'
import StoreLogo from '../../shared/StoreLogo/StoreLogo'
import { getCurrentCustomer } from '../../backend/customer/get-current-customer'
import CartLink from '../Cart/CartLink'
import ThemeToggle from '../ThemeToggle/ThemeToggle'
import StorefrontLogoutButton from './StorefrontLogoutButton'
import './StorefrontNav.css'

// Top bar of the customer website. Same on every storefront page.
// Shows a Login or Account link depending on the customer session.
export default async function StorefrontNav({ store }) {
  const base = `/store/${store.slug}`
  const customer = await getCurrentCustomer(store.id)

  // The logo is the brand mark for both text and image logos.
  // No extra store name next to it.
  const hasImageLogo = store.logoType === 'IMAGE' && Boolean(store.logoImageUrl)

  return (
    <header className="sf-nav">
      <Link className="sf-nav-brand" href={base}>
        <StoreLogo store={store} size={hasImageLogo ? 40 : 36} />
      </Link>

      <nav className="sf-nav-links">
        <Link className="sf-nav-link" href={base}>
          Home
        </Link>
        <Link className="sf-nav-link" href={`${base}/products`}>
          Products
        </Link>
        <CartLink storeSlug={store.slug} />
        <ThemeToggle />
        {customer ? (
          <>
            <Link className="sf-nav-link" href={`${base}/account`}>
              Account
            </Link>
            <StorefrontLogoutButton storeSlug={store.slug} />
          </>
        ) : (
          <Link className="sf-nav-link" href={`${base}/login`}>
            Login
          </Link>
        )}
      </nav>
    </header>
  )
}
