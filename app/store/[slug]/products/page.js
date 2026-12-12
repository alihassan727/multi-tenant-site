import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getStoreHome } from '../../../../backend/store/get-store-home'
import { getProducts } from '../../../../backend/product/get-products'
import { formatPrice } from '../../../../backend/product/format-price'
import StorefrontNav from '../../../../Component/StorefrontNav/StorefrontNav'

// All products of one store on its own page.
// The home page only shows a short grid; this page holds the full list,
// the category switch and the filters.
export default async function StoreProductsPage({ params, searchParams }) {
  const store = await getStoreHome(params.slug)
  if (!store) notFound()

  const all = await getProducts(store.id)
  const activeProducts = all.filter((product) => product.isActive)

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

  const validIds = new Set(
    store.filters.flatMap((filter) => filter.values.map((value) => value.id))
  )
  const selectedIds = requested.filter((id) => validIds.has(id))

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

  const hasFilters = store.filters.some((filter) => filter.values.length)
  const base = `/store/${store.slug}`
  const isFiltered = Boolean(activeCategory) || selectedIds.length > 0

  // Links on this page keep the user on this page.
  function pageHref({ category, values }) {
    const search = new URLSearchParams()
    if (category) search.set('category', category)
    values.forEach((id) => search.append('f', id))
    const query = search.toString()
    return `${query ? `?${query}` : ''}#list`
  }

  function filterHref(valueId) {
    const next = selectedIds.includes(valueId)
      ? selectedIds.filter((id) => id !== valueId)
      : [...selectedIds, valueId]
    return pageHref({ category: categoryId, values: next })
  }

  return (
    <main className="storefront">
      <StorefrontNav store={store} />

      <section className="sf-section sf-list-head" id="list">
        <div className="sf-section-head">
          <p className="sf-kicker">
            {activeCategory ? activeCategory.name : 'All products'}
          </p>
          <span className="sf-count">
            {products.length} {products.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {store.categories.length ? (
          <div className="sf-filter-values sf-cat-chips">
            <Link
              className={`sf-chip ${activeCategory ? '' : 'is-on'}`}
              href={pageHref({ category: '', values: selectedIds })}
            >
              All
            </Link>
            {store.categories.map((category) => (
              <Link
                className={`sf-chip ${
                  activeCategory && activeCategory.id === category.id
                    ? 'is-on'
                    : ''
                }`}
                key={category.id}
                href={pageHref({
                  category: category.id,
                  values: selectedIds,
                })}
              >
                {category.name}
              </Link>
            ))}
          </div>
        ) : null}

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
                        <Link
                          className={`sf-chip ${active ? 'is-on' : ''}`}
                          key={value.id}
                          href={filterHref(value.id)}
                          aria-pressed={active}
                        >
                          {value.label}
                        </Link>
                      )
                    })}
                  </div>
                </div>
              ))}
          </div>
        ) : null}

        {products.length === 0 ? (
          <div className="sf-empty">
            <p className="sf-empty-title">No products</p>
            <p className="sf-empty-text">
              {isFiltered
                ? 'Nothing matches this choice. Try another filter.'
                : 'This store has not added products.'}
            </p>
          </div>
        ) : (
          <div className="sf-grid">
            {products.map((product) => (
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
