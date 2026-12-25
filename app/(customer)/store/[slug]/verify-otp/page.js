import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../../../../backend/store/get-store-by-slug'
import CustomerVerifyOtpForm from '../../../../../customer/Auth/CustomerVerifyOtpForm'
import StorefrontNav from '../../../../../customer/StorefrontNav/StorefrontNav'
import { storeThemeStyle } from '../../../../../customer/StorefrontTheme/StorefrontTheme'
import '../../../../../customer/Auth/CustomerVerifyOtpForm.css'
import '../../../../../customer/StorefrontNav/StorefrontNav.css'

export default async function CustomerVerifyOtpPage({ params, searchParams }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  const email =
    typeof searchParams.email === 'string' ? searchParams.email : ''
  const name = typeof searchParams.name === 'string' ? searchParams.name : ''

  return (
    <main className="storefront" style={storeThemeStyle(store)}>
      <div className="storefront-shell">
        <StorefrontNav store={store} />
        <CustomerVerifyOtpForm
          storeSlug={store.slug}
          storeId={store.id}
          email={email}
          name={name}
        />
      </div>
    </main>
  )
}