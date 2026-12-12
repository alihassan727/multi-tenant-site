import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getStoreHome } from '../../../backend/store/get-store-home'
import { getProducts } from '../../../backend/product/get-products'
import { formatPrice } from '../../../backend/product/format-price'
import StoreLogo from '../../../Component/StoreLogo/StoreLogo'
import StorefrontNav from '../../../Component/StorefrontNav/StorefrontNav'
import '../../../Component-CSS/Storefront.css'
import '../../../Component-CSS/StorefrontFilters.css'
import '../../../Component-CSS/StorefrontNav.css'
import '../../../Component-CSS/StoreLogo.css'

export default async function StorefrontPage({ params, searchParams }) {
  // ONE query loads the store, its features, sales, filters, ads and
  // featured categories.
  const store = await getStoreHome(params.slug)
  if (!store) notFound()

  // Only the products this store marked as active.
  const all = await getProducts(store.id)
  const activeProducts = all.filter((product) => product.isActive)

  // Optional category filter from a featured category card.
  const categoryId =
    typeof searchParams.category === 'string' ? searchParams.category : ''
  const activeCategory = store.categories.find(
    (category) => category.id === categoryId
  )
  const categoryProducts = activeCategory
    ? activeProducts.filter((product) => product.categoryId === activeCategory.id)
    : activeProducts

  // Chosen filter values come from the URL: ?f=<valueId>&f=<valueId>.
  const rawFilters = searchParams.f
  const requested = Array.isArray(rawFilters)
    ? rawFilters
    : rawFilters
      ? [rawFilters]
      : []

  // Keep only values that still exist in this store.
  const validIds = new Set(
    store.filters.flatMap((filter) => filter.values.map((value) => value.id))
  )
  const selectedIds = requested.filter((id) => validIds.has(id))

  // Group the picks by filter: one product must match EACH used filter.
  const selectedByFilter = store.filters
    .map((filter) => ({
      id: filter.id,
      ids: filter.values
        .filter((value) => selectedIds.includes(value.id))
        .map((value) => value.id),
    }))
    .filter((group) => group.ids.length)

  const products = selectedByFilter.length
    ? categoryProducts.filter((product) =>
        selectedByFilter.every((group) =>
          product.filterValues.some((link) => group.ids.includes(link.valueId))
        )
      )
    : categoryProducts

  // A link that adds or removes one filter value.
  function filterHref(valueId) {
    const next = selectedIds.includes(valueId)
      ? selectedIds.filter((id) => id !== valueId)
      : [...selectedIds, valueId]

    const search = new URLSearchParams()
    if (categoryId) search.set('category', categoryId)
    next.forEach((id) => search.append('f', id))

    const query = search.toString()
    return `${query ? `?${query}` : ''}#products`
  }

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || ''
  const storeAddress = `${store.slug}.${rootDomain}`

  const hasHero = Boolean(
    store.heroTitle || store.heroSubtitle || store.heroImageUrl
  )
  const hasButton = Boolean(store.heroButtonLabel && store.heroButtonHref)
  const hasFilters = store.filters.some((filter) => filter.values.length)
  const banner = store.ads[0] || null

  return (
    <main className="storefront">
      <StorefrontNav store={store} />

      {hasHero ? (
        <section className="sf-hero">
          {store.heroImageUrl ? (
            <img className="sf-hero-photo" src={store.heroImageUrl} alt="" />
          ) : null}
          <span className="sf-hero-shade" aria-hidden="true" />

          <div className="sf-hero-inner">
            <p className="sf-kicker">{store.name}</p>
            <h1 className="sf-title">{store.heroTitle || store.name}</h1>
            {store.heroSubtitle ? (
              <p className="sf-sub">{store.heroSubtitle}</p>
            ) : null}
            {hasButton ? (
              <a className="sf-btn" href={store.heroButtonHref}>
                {store.heroButtonLabel}
              </a>
            ) : (
              <a className="sf-btn" href="#products">
                Shop now
              </a>
            )}
          </div>
        </section>
      ) : (
        <header className="sf-head">
          <StoreLogo store={store} size={76} />
          <h1 className="sf-head-name">{store.name}</h1>
          <p className="sf-kicker">{storeAddress}</p>
        </header>
      )}

      {store.features.length ? (
        <section className="sf-strip">
          <div className="sf-strip-inner">
            {store.features.map((feature) => (
              <div className="sf-strip-item" key={feature.id}>
                <span className="sf-strip-title">{feature.title}</span>
                {feature.text ? (
                  <span className="sf-strip-text">{feature.text}</span>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {store.description ? (
        <section className="sf-statement">
          <p className="sf-statement-text">{store.description}</p>
        </section>
      ) : null}

      {store.categories.length ? (
        <section className="sf-section">
          <div className="sf-section-head">
            <p className="sf-kicker">Shop by category</p>
          </div>

          <div className="sf-cats">
            {store.categories.map((category) => (
              <a
                className="sf-cat"
                key={category.id}
                href={`?category=${category.id}#products`}
              >
                {category.featuredImageUrl ? (
                  <img
                    className="sf-cat-photo"
                    src={category.featuredImageUrl}
                    alt=""
                  />
                ) : (
                  <span className="sf-cat-photo is-empty" />
                )}
                <span className="sf-cat-foot">
                  <span className="sf-cat-name">{category.name}</span>
                  <span className="sf-cat-arrow" aria-hidden="true">
                    →
                  </span>
                </span>
              </a>
            ))}
          </div>
        </section>
      ) : null}

      {banner ? (
        <section className="sf-section">
          <article className="sf-banner">
            <div className="sf-banner-copy">
              <h2 className="sf-banner-title">{banner.title}</h2>
              {banner.text ? (
                <p className="sf-banner-text">{banner.text}</p>
              ) : null}
              {banner.linkUrl && banner.linkLabel ? (
                <a className="sf-btn is-dark" href={banner.linkUrl}>
                  {banner.linkLabel}
                </a>
              ) : null}
            </div>

            {banner.imageUrl ? (
              <img className="sf-banner-photo" src={banner.imageUrl} alt="" />
            ) : (
              <span className="sf-banner-photo is-empty" />
            )}
          </article>
        </section>
      ) : null}

      <section className="sf-section" id="products">
        <div className="sf-section-head">
          <p className="sf-kicker">
            {activeCategory ? activeCategory.name : 'All products'}
          </p>
          {activeCategory || selectedIds.length ? (
            <a className="sf-clear" href="#products">
              Show all
            </a>
          ) : null}
        </div>

        {hasFilters ? (
          <div className="sf-filters">
            {store.filters
              .filter((filter) => filter.values.length)
              .map((filter) => (
                <div className="sf-filter-group" key={filter.id}>
                  <span className="sf-filter-name">{filter.name}</span>
                  <div className="sf-filter-values">
                    {filter.values.map((value) => {
                      const active = selectedIds.includes(value.id)
                      return (
                        <a
                          className={`sf-chip ${active ? 'is-on' : ''}`}
                          key={value.id}
                          href={filterHref(value.id)}
                          aria-pressed={active}
                        >
                          {value.label}
                        </a>
                      )
                    })}
                  </div>
                </div>
              ))}
          </div>
        ) : null}

        {products.length === 0 ? (
          <div className="sf-empty">
            <p className="sf-empty-title">No products yet</p>
            <p className="sf-empty-text">
              {activeCategory || selectedIds.length
                ? 'Nothing matches this choice. Try another filter.'
                : 'This store has not added products.'}
            </p>
          </div>
        ) : (
          <div className="sf-grid">
            {products.map((product) => (
              <Link
                className="sf-card"
                href={`/store/${store.slug}/product/${product.id}`}
                key={product.id}
              >
                <span className="sf-card-media">
                  {product.imageUrl ? (
                    <img
                      className="sf-card-photo"
                      src={product.imageUrl}
                      alt={product.name}
                    />
                  ) : (
                    <span className="sf-card-photo is-empty" />
                  )}
                </span>

                <span className="sf-card-body">
                  <span className="sf-card-name">{product.name}</span>
                  <span className="sf-card-price">
                    {formatPrice(product.price)}
                  </span>
                  {product.stock === 0 ? (
                    <span className="sf-card-stock">Out of stock</span>
                  ) : null}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {store.sales.length ? (
        <section className="sf-section">
          <div className="sf-section-head">
            <p className="sf-kicker">Offers</p>
          </div>

          <div className="sf-sales">
            {store.sales.map((sale) => (
              <article className="sf-sale" key={sale.id}>
                {sale.imageUrl ? (
                  <img className="sf-sale-photo" src={sale.imageUrl} alt="" />
                ) : null}
                <div className="sf-sale-body">
                  {sale.badge ? (
                    <span className="sf-kicker">{sale.badge}</span>
                  ) : null}
                  <h2 className="sf-sale-title">{sale.title}</h2>
                  {sale.description ? (
                    <p className="sf-sale-text">{sale.description}</p>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <footer className="sf-footer">
        <div className="sf-footer-inner">
          <div>
            <p className="sf-footer-name">{store.name}</p>
            <p className="sf-footer-address">{storeAddress}</p>
          </div>
          <a className="sf-footer-link" href="#products">
            All products
          </a>
        </div>
      </footer>
    </main>
  )
}
