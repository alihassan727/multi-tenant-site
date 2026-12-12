import SaleForm from '../../../../Component/SaleForm/SaleForm'
import { requireStore } from '../../../../backend/store/require-store'
import '../../../../Component-CSS/Sales.css'
import '../../../../Component-CSS/ImagePicker.css'
import '../../../../Component-CSS/Products.css'
import '../../../../Component-CSS/StoreForm.css'

export const metadata = {
  title: 'Add sale',
}

export default async function NewSalePage() {
  await requireStore()

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Add sale</h1>
        <p className="dash-sub">Fill the details and save.</p>
      </header>

      <SaleForm />
    </>
  )
}
