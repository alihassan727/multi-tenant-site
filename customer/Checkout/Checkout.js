import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../backend/store/get-store-by-slug'
import { getCurrentCustomer } from '../../backend/customer/get-current-customer'
import { getCheckoutPaymentOptions } from '../../backend/payment/get-payment-settings'
import { getDeliverySettings } from '../../backend/delivery/get-delivery-settings'
import StorefrontNav from '../StorefrontNav/StorefrontNav'
import { storeThemeStyle } from '../StorefrontTheme/StorefrontTheme'
import CheckoutForm from './CheckoutForm'
import './Checkout.css'
import '../StorefrontNav/StorefrontNav.css'

export default async function CheckoutPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  const customer = await getCurrentCustomer(store.id)
  // Only the enabled flags go to the browser, never the keys.
  const [paymentOptions, deliverySettings] = await Promise.all([
    getCheckoutPaymentOptions(store.id),
    getDeliverySettings(store.id),
  ])

  return (
    <main className="storefront" style={storeThemeStyle(store)}>
      <div className="storefront-shell">
        <StorefrontNav store={store} />
        <CheckoutForm
          storeSlug={store.slug}
          storeId={store.id}
          customer={customer}
          paymentOptions={paymentOptions}
          deliveryNote={deliverySettings.deliveryNote}
        />
      </div>
    </main>
  )
}
