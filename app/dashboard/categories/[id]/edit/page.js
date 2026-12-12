import { notFound } from 'next/navigation'
import CategoryForm from '../../../../../Component/CategoryForm/CategoryForm'
import { requireStore } from '../../../../../backend/store/require-store'
import { getCategories } from '../../../../../backend/category/get-categories'
import '../../../../../Component-CSS/Categories.css'
import '../../../../../Component-CSS/ImagePicker.css'
import '../../../../../Component-CSS/Products.css'
import '../../../../../Component-CSS/StoreForm.css'

export const metadata = {
  title: 'Rename category',
}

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
