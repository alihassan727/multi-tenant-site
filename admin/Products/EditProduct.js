import { notFound } from 'next/navigation'
import ProductForm from './ProductForm'
import { requireStore } from '../../backend/store/require-store'
import { getProduct } from '../../backend/product/get-product'
import { getCategories } from '../../backend/category/get-categories'
import { getFilters } from '../../backend/filter/get-filters'
import './Products.css'
import './ProductImages.css'
import './ProductOptions.css'
import '../Auth/StoreForm.css'
import '../Filters/Filters.css'

export default async function EditProductPage({ params }) {
  const { store } = await requireStore()

  // Product, categories and filters all need only store.id: one wait, not three.
  const [product, categories, filters] = await Promise.all([
    // Only a product of THIS store is found.
    getProduct(store.id, params.id),
    // The form shows the categories and filters of this store only.
    getCategories(store.id),
    getFilters(store.id),
  ])
  if (!product) notFound()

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
