import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../backend/store/get-store-by-slug'
import StorefrontNav from '../StorefrontNav/StorefrontNav'
import { storeThemeStyle } from '../StorefrontTheme/StorefrontTheme'
import CartView from './CartView'
import './Cart.css'
import '../StorefrontNav/StorefrontNav.css'

export default async function CartPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  return (
    <main className="storefront" style={storeThemeStyle(store)}>
      <div className="storefront-shell">
        <StorefrontNav store={store} />
        <CartView storeSlug={store.slug} />
      </div>
    </main>
  )
}