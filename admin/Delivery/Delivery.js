import DeliveryForm from './DeliveryForm'
import { requireStore } from '../../backend/store/require-store'
import { getDeliverySettings } from '../../backend/delivery/get-delivery-settings'
import '../Auth/StoreForm.css'
import './Delivery.css'

export default async function DeliveryPage() {
  // Only the owner reaches this page. The guard does the check.
  const { store } = await requireStore()
  const settings = await getDeliverySettings(store.id)

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Delivery</h1>
        <p className="dash-sub">
          Set store delivery charges. Each product can also use its own charge.
        </p>
      </header>

      <DeliveryForm settings={settings} />
    </>
  )
}
