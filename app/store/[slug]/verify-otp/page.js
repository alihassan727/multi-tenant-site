import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../../../backend/store/get-store-by-slug'
import CustomerVerifyOtpForm from '../../../../Component/CustomerVerifyOtpForm/CustomerVerifyOtpForm'
import StorefrontNav from '../../../../Component/StorefrontNav/StorefrontNav'
import '../../../../Component-CSS/CustomerVerifyOtpForm.css'
import '../../../../Component-CSS/StorefrontNav.css'

export default async function CustomerVerifyOtpPage({ params, searchParams }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  const email =
    typeof searchParams.email === 'string' ? searchParams.email : ''
  const name = typeof searchParams.name === 'string' ? searchParams.name : ''

  return (
    <main className="storefront">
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