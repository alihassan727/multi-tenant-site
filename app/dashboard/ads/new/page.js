import AdForm from '../../../../Component/AdForm/AdForm'
import { requireStore } from '../../../../backend/store/require-store'
import '../../../../Component-CSS/Ads.css'
import '../../../../Component-CSS/ImagePicker.css'
import '../../../../Component-CSS/Products.css'
import '../../../../Component-CSS/StoreForm.css'

export const metadata = {
  title: 'Add advertisement',
}

export default async function NewAdPage() {
  await requireStore()

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Add advertisement</h1>
        <p className="dash-sub">Fill the details and save.</p>
      </header>

      <AdForm />
    </>
  )
}
