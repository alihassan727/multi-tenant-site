import StoreInfoForm from './StoreInfoForm'
import { requireStore } from '../../backend/store/require-store'
import { getStoreProfile } from '../../backend/store/get-store-profile'
import '../Auth/StoreForm.css'
import './StoreInfo.css'

export default async function StoreInfoPage() {
  const { store } = await requireStore()
  const profile = await getStoreProfile(store.id)

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Store info</h1>
        <p className="dash-sub">
          About text and contact details shown on your storefront.
        </p>
      </header>

      <StoreInfoForm profile={profile} />
    </>
  )
}
