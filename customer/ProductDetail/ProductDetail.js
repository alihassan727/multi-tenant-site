import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../backend/store/get-store-by-slug'
import { getProduct } from '../../backend/product/get-product'
import { formatPrice } from '../../backend/product/format-price'
import { salePrice } from '../../backend/sale/sale-price'
import { getActiveSalePercents } from '../../backend/sale/sale-percent'
import StorefrontNav from '../StorefrontNav/StorefrontNav'
import { storeThemeStyle } from '../StorefrontTheme/StorefrontTheme'
import ProductGallery from './ProductGallery'
import ProductPurchase from './ProductPurchase'
import '../Storefront.css'
import '../StorefrontNav/StorefrontNav.css'
import './StorefrontProduct.css'

// One product on the customer website.
// The store comes from the address, so only THIS store's product is found.
export default async function StorefrontProductPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  const [product, salePercents] = await Promise.all([
    getProduct(store.id, params.id),
    getActiveSalePercents(store.id),
  ])
  // A hidden or missing product is not shown to customers.
  if (!product || !product.isActive) notFound()

  // A live sale on this product shows the cut price here too.
  const salePercent = salePercents.get(product.id) || 0
  const cutPrice = salePrice(product.price, salePercent)

  const photos = product.images.length
    ? product.images
    : product.imageUrl
      ? [product.imageUrl]
      : []

  const base = `/store/${store.slug}`
  const stockText =
    product.stock === 0
      ? 'Out of stock'
      : product.stock <= 5
        ? `Only ${product.stock} left`
        : 'In stock'

  return (
    <main className="storefront" style={storeThemeStyle(store)}>
      <StorefrontNav store={store} />

      <div className="sfp-wrap">
        <nav className="sfp-crumbs" aria-label="Breadcrumb">
          <Link href={base}>Home</Link>
          <span className="sfp-crumb-sep">/</span>
          {product.category ? (
            <>
              <Link href={`${base}/products?category=${product.category.id}`}>
                {product.category.name}
              </Link>
              <span className="sfp-crumb-sep">/</span>
            </>
          ) : (
            <>
              <Link href={`${base}/products`}>Products</Link>
              <span className="sfp-crumb-sep">/</span>
            </>
          )}
          <span className="sfp-crumb-now">{product.name}</span>
        </nav>

        <section className="sfp-card">
          <ProductGallery images={photos} name={product.name} />

          <div className="sfp-info">
            {product.category ? (
              <p className="sfp-eyebrow">{product.category.name}</p>
            ) : (
              <p className="sfp-eyebrow">Product</p>
            )}

            <h1 className="sfp-name">{product.name}</h1>

            <p
              className={`sfp-stock ${
                product.stock === 0 ? 'is-out' : 'is-in'
              }`}
            >
              {stockText}
            </p>

            <div className="sfp-pricing">
              {salePercent > 0 ? (
                <>
                  <span className="sfp-sale-tag">-{salePercent}%</span>
                  <span className="sfp-sale-now">{formatPrice(cutPrice)}</span>
                  <span className="sfp-sale-was">
                    {formatPrice(product.price)}
                  </span>
                </>
              ) : (
                <span className="sfp-plain-price">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            <ProductPurchase
              product={product}
              storeSlug={store.slug}
              salePercent={salePercent}
            />
          </div>
        </section>

        {product.description || product.filterTags.length ? (
          <section className="sfp-details">
            <div className="sfp-details-main">
              {product.description ? (
                <>
                  <h2 className="sfp-heading">Description</h2>
                  <p className="sfp-text">{product.description}</p>
                </>
              ) : null}
            </div>

            <aside className="sfp-details-side">
              {product.filterTags.length ? (
                <>
                  <h2 className="sfp-heading">Details</h2>
                  <ul className="sfp-tags">
                    {product.filterTags.map((tag) => (
                      <li className="sfp-tag" key={tag.id}>
                        <span>{tag.filter}</span>
                        <strong>{tag.label}</strong>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </aside>
          </section>
        ) : null}
      </div>
    </main>
  )
}
