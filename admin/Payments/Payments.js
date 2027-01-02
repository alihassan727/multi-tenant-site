import { requireStore } from '../../backend/store/require-store'
import { getPaymentSettingsForDashboard } from '../../backend/payment/get-payment-settings'
import PaymentsForm from './PaymentsForm'
import '../Auth/StoreForm.css'
import './Payments.css'

export default async function PaymentsPage() {
  // Only the owner reaches this page. The guard does the check.
  const { store } = await requireStore()

  // Masked settings only: secrets never go to the browser.
  const settings = await getPaymentSettingsForDashboard(store.id)

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || ''
  const webhookUrl = `https://${rootDomain}/api/safepay/webhook/${store.id}`

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Payments</h1>
        <p className="dash-sub">
          Connect your own Safepay account. Customers pay directly into it.
        </p>
      </header>

      <div className="payments-panel">
        <PaymentsForm settings={settings} webhookUrl={webhookUrl} />
      </div>
    </>
  )
}
