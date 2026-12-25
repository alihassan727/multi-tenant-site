import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../backend/store/get-store-by-slug'
import { getCurrentCustomer } from '../../backend/customer/get-current-customer'
import StorefrontNav from '../StorefrontNav/StorefrontNav'
import { storeThemeStyle } from '../StorefrontTheme/StorefrontTheme'
import CheckoutForm from './CheckoutForm'
import './Checkout.css'
import '../StorefrontNav/StorefrontNav.css'

export default async function CheckoutPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  const customer = await getCurrentCustomer(store.id)

  return (
    <main className="storefront" style={storeThemeStyle(store)}>
      <div className="storefront-shell">
        <StorefrontNav store={store} />
        <CheckoutForm storeSlug={store.slug} storeId={store.id} customer={customer} />
      </div>
    </main>
  )
}