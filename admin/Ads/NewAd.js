import AdForm from './AdForm'
import { requireStore } from '../../backend/store/require-store'
import './Ads.css'
import '../../shared/ImagePicker/ImagePicker.css'
import '../Products/Products.css'
import '../Auth/StoreForm.css'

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
