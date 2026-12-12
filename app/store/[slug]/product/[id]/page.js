import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../../../../backend/store/get-store-by-slug'
import { getProduct } from '../../../../../backend/product/get-product'
import StorefrontNav from '../../../../../Component/StorefrontNav/StorefrontNav'
import ProductGallery from '../../../../../Component/ProductGallery/ProductGallery'
import ProductPurchase from '../../../../../Component/ProductPurchase/ProductPurchase'
import '../../../../../Component-CSS/Storefront.css'
import '../../../../../Component-CSS/StorefrontNav.css'
import '../../../../../Component-CSS/StorefrontProduct.css'

// One product on the customer website.
// The store comes from the address, so only THIS store's product is found.
export default async function StorefrontProductPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  const product = await getProduct(store.id, params.id)
  // A hidden or missing product is not shown to customers.
  if (!product || !product.isActive) notFound()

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
    <main className="storefront">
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

            <ProductPurchase product={product} storeSlug={store.slug} />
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
