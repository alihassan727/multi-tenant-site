import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../../../backend/store/get-store-by-slug'
import CustomerSignupForm from '../../../../Component/CustomerSignupForm/CustomerSignupForm'
import StorefrontNav from '../../../../Component/StorefrontNav/StorefrontNav'
import '../../../../Component-CSS/CustomerSignupForm.css'
import '../../../../Component-CSS/PasswordInput.css'
import '../../../../Component-CSS/StorefrontNav.css'

export default async function CustomerSignupPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  return (
    <main className="storefront">
      <div className="storefront-shell">
        <StorefrontNav store={store} />
        <CustomerSignupForm storeSlug={store.slug} />
      </div>
    </main>
  )
}