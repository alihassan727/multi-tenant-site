import PoliciesForm from './PoliciesForm'
import { requireStore } from '../../backend/store/require-store'
import { getStorePolicies } from '../../backend/store/get-store-policies'
import '../Auth/StoreForm.css'
import './Policies.css'

export default async function PoliciesPage() {
  const { store } = await requireStore()
  const policies = await getStorePolicies(store.id)

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Policies</h1>
        <p className="dash-sub">
          Plain text shown on your storefront. Line breaks are kept.
        </p>
      </header>

      <PoliciesForm policies={policies} storeSlug={store.slug} />
    </>
  )
}
