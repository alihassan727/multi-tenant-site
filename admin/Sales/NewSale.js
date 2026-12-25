import SaleForm from './SaleForm'
import { requireStore } from '../../backend/store/require-store'
import { getProducts } from '../../backend/product/get-products'
import './Sales.css'
import '../../shared/ImagePicker/ImagePicker.css'
import '../Products/Products.css'
import '../Auth/StoreForm.css'

export default async function NewSalePage() {
  const { store } = await requireStore()

  // The owner picks the products of this sale from this store only.
  const products = await getProducts(store.id)

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Add sale</h1>
        <p className="dash-sub">Fill the details and save.</p>
      </header>

      <SaleForm products={products} />
    </>
  )
}
