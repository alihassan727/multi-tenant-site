import StoreSettingsForm from './StoreSettingsForm'
import { requireStore } from '../../backend/store/require-store'
import '../Auth/StoreForm.css'
import '../Auth/LogoEditor.css'
import '../../shared/StoreLogo/StoreLogo.css'
import './StoreSettingsForm.css'
import '../../shared/ImagePicker/ImagePicker.css'
import '../Products/Products.css'

export default async function SettingsPage() {
  // Only the owner reaches this page. The guard does the check.
  const { store } = await requireStore()

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Store settings</h1>
        <p className="dash-sub">
          Change the name, description and logo of your store.
        </p>
      </header>

      <StoreSettingsForm store={store} />
    </>
  )
}
