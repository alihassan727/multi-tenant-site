import { notFound } from 'next/navigation'
import ProductForm from '../../../../../Component/ProductForm/ProductForm'
import { requireStore } from '../../../../../backend/store/require-store'
import { getProduct } from '../../../../../backend/product/get-product'
import { getCategories } from '../../../../../backend/category/get-categories'
import { getFilters } from '../../../../../backend/filter/get-filters'
import '../../../../../Component-CSS/Products.css'
import '../../../../../Component-CSS/ProductImages.css'
import '../../../../../Component-CSS/ProductOptions.css'
import '../../../../../Component-CSS/StoreForm.css'
import '../../../../../Component-CSS/Filters.css'

export const metadata = {
  title: 'Edit product',
}

export default async function EditProductPage({ params }) {
  const { store } = await requireStore()

  // Only a product of THIS store is found.
  const product = await getProduct(store.id, params.id)
  if (!product) notFound()

  // The form shows the categories and filters of this store only.
  const [categories, filters] = await Promise.all([
    getCategories(store.id),
    getFilters(store.id),
  ])

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Edit product</h1>
        <p className="dash-sub">{product.name}</p>
      </header>

      <ProductForm product={product} categories={categories} filters={filters} />
    </>
  )
}
