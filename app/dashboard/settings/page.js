import StoreSettingsForm from '../../../Component/StoreSettingsForm/StoreSettingsForm'
import { requireStore } from '../../../backend/store/require-store'
import '../../../Component-CSS/StoreForm.css'
import '../../../Component-CSS/LogoEditor.css'
import '../../../Component-CSS/StoreLogo.css'
import '../../../Component-CSS/StoreSettingsForm.css'
import '../../../Component-CSS/ImagePicker.css'
import '../../../Component-CSS/Products.css'

export const metadata = {
  title: 'Store settings',
}

export default async function SettingsPage() {
  // Only the owner reaches this page. The guard does the check.
  const { store } = await requireStore()

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Store settings</h1>
        <p className="dash-sub">
          Change the name, the description and the logo of your store.
        </p>
      </header>

      <StoreSettingsForm store={store} />
    </>
  )
}
