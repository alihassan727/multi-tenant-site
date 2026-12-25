import Link from 'next/link'
import CategoryForm from './CategoryForm'
import CategoryDeleteButton from './CategoryDeleteButton'
import CardError from '../Shimmer/CardError'
import { requireStore } from '../../backend/store/require-store'
import { getCategories } from '../../backend/category/get-categories'
import { settleOne } from '../../backend/settle'
import Pagination from '../../shared/Pagination/Pagination'
import { paginate, readPage } from '../../backend/pagination'
import './Categories.css'
import '../../shared/ImagePicker/ImagePicker.css'
import '../Products/Products.css'
import '../Auth/StoreForm.css'

export default async function CategoriesPage({ searchParams }) {
  const { store } = await requireStore()

  // Only this store's categories: the helper filters by storeId.
  const result = await settleOne(getCategories(store.id))
  const categories = result.ok ? result.data : []
  const paged = paginate(categories, readPage(searchParams), 12)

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
            {!result.ok
              ? ''
              : categories.length === 1
                ? '1 category'
                : `${categories.length} categories`}
          </p>
        </div>

        {!result.ok ? (
          <CardError title="Could not load categories." />
        ) : categories.length ? (
          <>
          <ul className="cat-list">
            {paged.items.map((category) => (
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

          <Pagination
            page={paged.page}
            pages={paged.pages}
            total={paged.total}
            from={paged.from}
            to={paged.to}
            basePath="/dashboard/categories"
            searchParams={searchParams}
          />
          </>
        ) : (
          <p className="cat-empty">
            No categories yet. Add one above, for example &quot;Shoes&quot;.
          </p>
        )}
      </section>
    </>
  )
}
