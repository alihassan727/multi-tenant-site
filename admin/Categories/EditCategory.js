import { notFound } from 'next/navigation'
import CategoryForm from './CategoryForm'
import { requireStore } from '../../backend/store/require-store'
import { getCategories } from '../../backend/category/get-categories'
import './Categories.css'
import '../../shared/ImagePicker/ImagePicker.css'
import '../Products/Products.css'
import '../Auth/StoreForm.css'

export default async function EditCategoryPage({ params }) {
  const { store } = await requireStore()

  // Only a category of THIS store is found.
  const categories = await getCategories(store.id)
  const category = categories.find((item) => item.id === params.id)
  if (!category) notFound()

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Rename category</h1>
        <p className="dash-sub">{category.name}</p>
      </header>

      <section className="dash-card cat-card">
        <CategoryForm category={category} />
      </section>
    </>
  )
}
