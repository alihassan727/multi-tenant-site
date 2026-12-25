import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getStoreHome } from '../../backend/store/get-store-home'
import { getSale } from '../../backend/sale/get-sale'
import { salePrice, formatSaleRange } from '../../backend/sale/sale-price'
import { formatPrice } from '../../backend/product/format-price'
import StorefrontNav from '../StorefrontNav/StorefrontNav'
import { storeThemeStyle } from '../StorefrontTheme/StorefrontTheme'
import '../Storefront.css'
import '../StorefrontNav/StorefrontNav.css'
import '../../shared/StoreLogo/StoreLogo.css'

// One sale page of one store: only the products of THIS sale,
// with the sale percent taken off the price.
export default async function StoreSalePage({ params }) {
  const store = await getStoreHome(params.slug)
  if (!store) notFound()

  // Hidden sale, wrong store or outside the dates = not found.
  const sale = await getSale(store.id, params.id)
  if (!sale) notFound()

  const base = `/store/${store.slug}`
  const off = sale.discountPercent

  return (
    <main className="storefront" style={storeThemeStyle(store)}>
      <StorefrontNav store={store} />

      <section className="sf-offer">
        {sale.imageUrl ? (
          <img
            className="sf-offer-photo"
            src={sale.imageUrl}
            alt=""
            fetchpriority="high"
            decoding="async"
          />
        ) : null}
        <span className="sf-offer-shade" aria-hidden="true" />

        <div className="sf-offer-inner">
          {sale.badge ? <p className="sf-kicker">{sale.badge}</p> : <p className="sf-kicker">Sale</p>}
          <h1 className="sf-offer-title">{sale.title}</h1>
          {sale.description ? (
            <p className="sf-offer-text">{sale.description}</p>
          ) : null}

          <div className="sf-offer-meta">
            {off > 0 ? (
              <span className="sf-offer-tag">{off}% off</span>
            ) : null}
            <span className="sf-offer-date">{formatSaleRange(sale)}</span>
          </div>
        </div>
      </section>

      <section className="sf-section">
        <div className="sf-section-head">
          <p className="sf-kicker">Products in this sale</p>
          <span className="sf-count">
            {sale.products.length}{' '}
            {sale.products.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {sale.products.length === 0 ? (
          <div className="sf-empty">
            <p className="sf-empty-title">No products yet</p>
            <p className="sf-empty-text">
              This sale has no products. Please come back later.
            </p>
          </div>
        ) : (
          <div className="sf-grid">
            {sale.products.map((product) => {
              const cut = salePrice(product.price, off)
              return (
                <Link
                  className="sf-card"
                  href={`${base}/product/${product.id}`}
                  key={product.id}
                >
                  <span className="sf-card-media">
                    {product.imageUrl ? (
                      <img
                        className="sf-card-photo"
                        src={product.imageUrl}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <span className="sf-card-photo is-empty" />
                    )}
                    {off > 0 ? (
                      <span className="sf-card-tag">-{off}%</span>
                    ) : null}
                  </span>

                  <span className="sf-card-body">
                    <span className="sf-card-name">{product.name}</span>
                    <span className="sf-price">
                      <span className="sf-price-now">{formatPrice(cut)}</span>
                      {off > 0 ? (
                        <span className="sf-price-was">
                          {formatPrice(product.price)}
                        </span>
                      ) : null}
                    </span>
                    {product.stock === 0 ? (
                      <span className="sf-card-stock">Out of stock</span>
                    ) : null}
                  </span>
                </Link>
              )
            })}
          </div>
        )}
      </section>

      <footer className="sf-footer">
        <div className="sf-footer-inner">
          <div>
            <p className="sf-footer-name">{store.name}</p>
          </div>
          <Link className="sf-footer-link" href={base}>
            Back to store
          </Link>
        </div>
      </footer>
    </main>
  )
}
