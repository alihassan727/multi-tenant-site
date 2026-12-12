import ProductForm from '../../../../Component/ProductForm/ProductForm'
import { requireStore } from '../../../../backend/store/require-store'
import { getCategories } from '../../../../backend/category/get-categories'
import { getFilters } from '../../../../backend/filter/get-filters'
import '../../../../Component-CSS/Products.css'
import '../../../../Component-CSS/ProductImages.css'
import '../../../../Component-CSS/ProductOptions.css'
import '../../../../Component-CSS/StoreForm.css'
import '../../../../Component-CSS/Filters.css'

export const metadata = {
  title: 'Add product',
}

export default async function NewProductPage() {
  // Guard: only an owner with a store can add products.
  const { store } = await requireStore()

  // The form shows the categories and filters of this store only.
  const [categories, filters] = await Promise.all([
    getCategories(store.id),
    getFilters(store.id),
  ])

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Add product</h1>
        <p className="dash-sub">Fill the details and save.</p>
      </header>

      <ProductForm categories={categories} filters={filters} />
    </>
  )
}
