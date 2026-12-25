import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireStore } from '../../backend/store/require-store'
import { getProduct } from '../../backend/product/get-product'
import { formatPrice } from '../../backend/product/format-price'
import { getStockHistory } from '../../backend/inventory/get-stock-history'
import StockHistory from '../Inventory/StockHistory'
import './Products.css'
import '../../customer/ProductDetail/ProductDetail.css'
import '../Inventory/Inventory.css'

// Read-only view of one product. Edit is one click away.
export default async function ProductDetailPage({ params }) {
  const { store } = await requireStore()

  // Product and its stock history both need only store.id and params.id,
  // so they run together. If the product is missing, the page 404s.
  const [product, moves] = await Promise.all([
    // Only a product of THIS store is found.
    getProduct(store.id, params.id),
    // Stock history of this one product, still filtered by storeId.
    getStockHistory(store.id, { productId: params.id, take: 8 }),
  ])
  if (!product) notFound()

  const photos = product.images.length ? product.images : []

  return (
    <>
      <header className="dash-header">
        <Link className="pd-back" href="/dashboard/products">
          ← All products
        </Link>
        <h1 className="dash-title">{product.name}</h1>
        <p className="dash-sub">
          <span
            className={`products-status ${
              product.isActive ? 'is-on' : 'is-off'
            }`}
          >
            {product.isActive ? 'Active' : 'Hidden'}
          </span>
        </p>
      </header>

      <section className="dash-card pd-card">
        <div className="pd-layout">
          <div className="pd-gallery">
            {photos.length ? (
              photos.map((url, index) => (
                <figure className="pd-photo" key={url}>
                  <img
                    src={url}
                    alt={`${product.name} image ${index + 1}`}
                    loading="lazy"
                    decoding="async"
                  />
                  {index === 0 ? <figcaption>Cover</figcaption> : null}
                </figure>
              ))
            ) : (
              <div className="pd-photo-empty">No images yet</div>
            )}
          </div>

          <div className="pd-info">
            <p className="pd-price">{formatPrice(product.price)}</p>

            <dl className="pd-meta">
              <div className="pd-meta-row">
                <dt>Stock</dt>
                <dd>{product.stock === 0 ? 'Out of stock' : product.stock}</dd>
              </div>
              <div className="pd-meta-row">
                <dt>Category</dt>
                <dd>{product.category ? product.category.name : 'None'}</dd>
              </div>
              <div className="pd-meta-row">
                <dt>Options</dt>
                <dd>
                  {product.options.length ? product.options.length : 'None'}
                </dd>
              </div>
              <div className="pd-meta-row">
                <dt>Added</dt>
                <dd>{product.createdAt.toISOString().slice(0, 10)}</dd>
              </div>
              <div className="pd-meta-row">
                <dt>Last change</dt>
                <dd>{product.updatedAt.toISOString().slice(0, 10)}</dd>
              </div>
            </dl>

            <div className="pd-block">
              <h2 className="pd-heading">Description</h2>
              <p className="pd-text">
                {product.description || 'No description added.'}
              </p>
            </div>

            <div className="pd-block">
              <h2 className="pd-heading">Variants</h2>
              {product.options.length ? (
                <ul className="pd-options">
                  {product.options.map((option) => (
                    <li className="pd-option" key={option.name}>
                      <span className="pd-option-name">{option.name}</span>
                      <span className="pd-chips">
                        {option.values.map((value) => (
                          <span className="pd-chip" key={value}>
                            {value}
                          </span>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="pd-text">
                  No variants. Customers pick this product as it is.
                </p>
              )}
            </div>

            <div className="pd-block">
              <h2 className="pd-heading">Filters</h2>
              {product.filterTags.length ? (
                <ul className="pd-options">
                  {product.filterTags.map((tag) => (
                    <li className="pd-option" key={tag.id}>
                      <span className="pd-option-name">{tag.filter}</span>
                      <span className="pd-chips">
                        <span className="pd-chip">{tag.label}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="pd-text">
                  No filters picked. Customers cannot filter this product yet.
                </p>
              )}
            </div>

            <div className="pd-block">
              <h2 className="pd-heading">Stock history</h2>
              <StockHistory
                moves={moves}
                showProduct={false}
                emptyText="No stock changes yet."
              />
            </div>

            <div className="pd-actions">
              <Link
                className="dash-button dash-button-primary"
                href={`/dashboard/products/${product.id}/edit`}
              >
                Edit product
              </Link>
              <Link className="dash-button" href="/dashboard/products">
                Back to products
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
