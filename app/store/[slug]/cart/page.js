import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../../../backend/store/get-store-by-slug'
import StorefrontNav from '../../../../Component/StorefrontNav/StorefrontNav'
import CartView from '../../../../Component/Cart/CartView'
import '../../../../Component-CSS/Cart.css'
import '../../../../Component-CSS/StorefrontNav.css'

export default async function CartPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  return (
    <main className="storefront">
      <div className="storefront-shell">
        <StorefrontNav store={store} />
        <CartView storeSlug={store.slug} />
      </div>
    </main>
  )
}