import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../../../backend/store/get-store-by-slug'
import CustomerLoginForm from '../../../../Component/CustomerLoginForm/CustomerLoginForm'
import StorefrontNav from '../../../../Component/StorefrontNav/StorefrontNav'
import '../../../../Component-CSS/CustomerLoginForm.css'
import '../../../../Component-CSS/PasswordInput.css'
import '../../../../Component-CSS/StorefrontNav.css'

export default async function CustomerLoginPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  return (
    <main className="storefront">
      <div className="storefront-shell">
        <StorefrontNav store={store} />
        <CustomerLoginForm storeSlug={store.slug} storeId={store.id} />
      </div>
    </main>
  )
}