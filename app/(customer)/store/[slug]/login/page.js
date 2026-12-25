import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../../../../backend/store/get-store-by-slug'
import CustomerLoginForm from '../../../../../customer/Auth/CustomerLoginForm'
import StorefrontNav from '../../../../../customer/StorefrontNav/StorefrontNav'
import { storeThemeStyle } from '../../../../../customer/StorefrontTheme/StorefrontTheme'
import '../../../../../customer/Auth/CustomerLoginForm.css'
import '../../../../../shared/PasswordInput/PasswordInput.css'
import '../../../../../customer/StorefrontNav/StorefrontNav.css'

export default async function CustomerLoginPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  return (
    <main className="storefront" style={storeThemeStyle(store)}>
      <div className="storefront-shell">
        <StorefrontNav store={store} />
        <CustomerLoginForm storeSlug={store.slug} storeId={store.id} />
      </div>
    </main>
  )
}