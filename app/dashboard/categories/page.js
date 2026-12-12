import Link from 'next/link'
import CategoryForm from '../../../Component/CategoryForm/CategoryForm'
import CategoryDeleteButton from '../../../Component/CategoryDeleteButton/CategoryDeleteButton'
import { requireStore } from '../../../backend/store/require-store'
import { getCategories } from '../../../backend/category/get-categories'
import '../../../Component-CSS/Categories.css'
import '../../../Component-CSS/ImagePicker.css'
import '../../../Component-CSS/Products.css'
import '../../../Component-CSS/StoreForm.css'

export const metadata = {
  title: 'Categories',
}

export default async function CategoriesPage() {
  const { store } = await requireStore()

  // Only this store's categories: the helper filters by storeId.
  const categories = await getCategories(store.id)

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Categories</h1>
        <p className="dash-sub">
          Group your products. Add a category, then pick it in a product.
        </p>
      </header>

      <section className="dash-card cat-card">
        <CategoryForm />
      </section>

      <section className="dash-card cat-card">
        <div className="cat-head">
          <h2 className="cat-title">Your categories</h2>
          <p className="cat-total">
            {categories.length === 1
              ? '1 category'
              : `${categories.length} categories`}
          </p>
        </div>

        {categories.length ? (
          <ul className="cat-list">
            {categories.map((category) => (
              <li className="cat-row" key={category.id}>
                <div className="cat-row-body">
                  <p className="cat-name">{category.name}</p>
                  <p className="cat-count">
                    {category._count.products === 1
                      ? '1 product'
                      : `${category._count.products} products`}
                    {category.featured ? ' · On home page' : ''}
                  </p>
                </div>

                <div className="cat-row-actions">
                  <Link
                    className="cat-link"
                    href={`/dashboard/categories/${category.id}/edit`}
                  >
                    Rename
                  </Link>
                  <CategoryDeleteButton id={category.id} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="cat-empty">
            No categories yet. Add one above, for example &quot;Shoes&quot;.
          </p>
        )}
      </section>
    </>
  )
}
