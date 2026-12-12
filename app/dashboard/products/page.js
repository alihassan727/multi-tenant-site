import Link from 'next/link'
import ProductDeleteButton from '../../../Component/ProductDeleteButton/ProductDeleteButton'
import { requireStore } from '../../../backend/store/require-store'
import { getProducts } from '../../../backend/product/get-products'
import { getCategories } from '../../../backend/category/get-categories'
import { formatPrice } from '../../../backend/product/format-price'
import '../../../Component-CSS/Products.css'

export const metadata = {
  title: 'Products',
}

export default async function ProductsPage({ searchParams }) {
  const { store } = await requireStore()

  // Only this store's products and categories: the helpers filter by storeId.
  const [products, categories] = await Promise.all([
    getProducts(store.id),
    getCategories(store.id),
  ])

  // Optional filter: /dashboard/products?category=<id>
  const activeCategory =
    typeof searchParams.category === 'string' ? searchParams.category : ''

  const visible = activeCategory
    ? products.filter((product) => product.categoryId === activeCategory)
    : products

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Products</h1>
        <p className="dash-sub">Everything you sell in this store.</p>
      </header>

      <section className="dash-card">
        <div className="products-toolbar">
          <p className="products-count">
            {visible.length === 1
              ? '1 product'
              : `${visible.length} products`}
          </p>
          <Link
            className="dash-button dash-button-primary"
            href="/dashboard/products/new"
          >
            Add product
          </Link>
        </div>

        {categories.length ? (
          <div className="products-filter">
            <Link
              className={`products-chip ${activeCategory ? '' : 'is-active'}`}
              href="/dashboard/products"
            >
              All
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                className={`products-chip ${
                  activeCategory === category.id ? 'is-active' : ''
                }`}
                href={`/dashboard/products?category=${category.id}`}
              >
                {category.name}
              </Link>
            ))}
          </div>
        ) : null}

        {visible.length ? (
          <div className="products-table-wrap">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {visible.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="products-cell">
                        {product.imageUrl ? (
                          <img
                            className="products-thumb"
                            src={product.imageUrl}
                            alt=""
                          />
                        ) : (
                          <span className="products-thumb products-thumb-empty" />
                        )}
                        <div>
                          <Link
                            className="products-name"
                            href={`/dashboard/products/${product.id}`}
                          >
                            {product.name}
                          </Link>
                          {product.description ? (
                            <p className="products-desc">
                              {product.description}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td>
                      {product.category ? (
                        product.category.name
                      ) : (
                        <span className="products-muted">—</span>
                      )}
                    </td>
                    <td>{formatPrice(product.price)}</td>
                    <td>{product.stock}</td>
                    <td>
                      <span
                        className={`products-status ${
                          product.isActive ? 'is-on' : 'is-off'
                        }`}
                      >
                        {product.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td>
                      <div className="products-actions">
                        <Link
                          className="products-link"
                          href={`/dashboard/products/${product.id}`}
                        >
                          View
                        </Link>
                        <Link
                          className="products-link"
                          href={`/dashboard/products/${product.id}/edit`}
                        >
                          Edit
                        </Link>
                        <ProductDeleteButton id={product.id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="products-empty">
            <p className="products-empty-title">
              {activeCategory ? 'No products in this category' : 'No products yet'}
            </p>
            <p className="products-empty-text">
              {activeCategory
                ? 'Add a product, then pick this category in the form.'
                : 'Add your first product. It will show on your storefront.'}
            </p>
            <Link
              className="dash-button dash-button-primary"
              href="/dashboard/products/new"
            >
              Add product
            </Link>
          </div>
        )}
      </section>
    </>
  )
}
