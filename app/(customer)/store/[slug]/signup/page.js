import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../../../../backend/store/get-store-by-slug'
import CustomerSignupForm from '../../../../../customer/Auth/CustomerSignupForm'
import StorefrontNav from '../../../../../customer/StorefrontNav/StorefrontNav'
import { storeThemeStyle } from '../../../../../customer/StorefrontTheme/StorefrontTheme'
import '../../../../../customer/Auth/CustomerSignupForm.css'
import '../../../../../shared/PasswordInput/PasswordInput.css'
import '../../../../../customer/StorefrontNav/StorefrontNav.css'

export default async function CustomerSignupPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  return (
    <main className="storefront" style={storeThemeStyle(store)}>
      <div className="storefront-shell">
        <StorefrontNav store={store} />
        <CustomerSignupForm storeSlug={store.slug} />
      </div>
    </main>
  )
}