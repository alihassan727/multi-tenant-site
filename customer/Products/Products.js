import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getStoreHome } from '../../backend/store/get-store-home'
import { getProducts } from '../../backend/product/get-products'
import { formatPrice } from '../../backend/product/format-price'
import { salePrice } from '../../backend/sale/sale-price'
import { salePercentsFromSales } from '../../backend/sale/sale-percent'
import { getCategories } from '../../backend/category/get-categories'
import StorefrontNav from '../StorefrontNav/StorefrontNav'
import FilterMenu from '../FilterMenu/FilterMenu'
import { storeThemeStyle } from '../StorefrontTheme/StorefrontTheme'
import Pagination from '../../shared/Pagination/Pagination'
import { paginate, readPage } from '../../backend/pagination'

// All products of one store on its own page.
// The home page only shows a short grid; this page holds the full list,
// the category switch and the filters.
export default async function StoreProductsPage({ params, searchParams }) {
  const store = await getStoreHome(params.slug)
  if (!store) notFound()

  // All categories of this store (not only the featured ones), so every
  // category card on the home page can open a filtered product list here.
  const [all, categories] = await Promise.all([
    getProducts(store.id),
    getCategories(store.id),
  ])
  const activeProducts = all.filter((product) => product.isActive)
  const salePercents = salePercentsFromSales(store.sales)

  const categoryId =
    typeof searchParams.category === 'string' ? searchParams.category : ''
  const activeCategory = categories.find(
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

  const usableFilters = store.filters.filter(
    (filter) => filter.values.length
  )
  const base = `/store/${store.slug}`
  // Products are paged: 12 cards per page.
  const paged = paginate(products, readPage(searchParams), 12)
  const isFiltered = Boolean(activeCategory) || selectedIds.length > 0

  // Links on this page keep the user on this page.
  function pageHref({ category, values }) {
    const search = new URLSearchParams()
    if (category) search.set('category', category)
    values.forEach((id) => search.append('f', id))
    const query = search.toString()
    return `${query ? `?${query}` : ''}#list`
  }


  return (
    <main className="storefront" style={storeThemeStyle(store)}>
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

        {categories.length ? (
          <div className="sf-filter-values sf-cat-chips">
            <Link
              className={`sf-chip ${activeCategory ? '' : 'is-on'}`}
              href={pageHref({ category: '', values: selectedIds })}
            >
              All
            </Link>
            {categories.map((category) => (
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

        <FilterMenu
          filters={usableFilters}
          selectedIds={selectedIds}
          categoryId={categoryId}
          basePath={`${base}/products`}
          hash="#list"
        />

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
          <>
            <div className="sf-grid">
              {paged.items.map((product) => {
                const percent = salePercents.get(product.id) || 0
                const cut = salePrice(product.price, percent)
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
                      {percent > 0 ? (
                        <span className="sf-card-tag">-{percent}%</span>
                      ) : null}
                    </span>

                    <span className="sf-card-body">
                      <span className="sf-card-name">{product.name}</span>
                      {percent > 0 ? (
                        <span className="sf-price">
                          <span className="sf-price-now">
                            {formatPrice(cut)}
                          </span>
                          <span className="sf-price-was">
                            {formatPrice(product.price)}
                          </span>
                        </span>
                      ) : (
                        <span className="sf-card-price">
                          {formatPrice(product.price)}
                        </span>
                      )}
                      {product.stock === 0 ? (
                        <span className="sf-card-stock">Out of stock</span>
                      ) : null}
                    </span>
                  </Link>
                )
              })}
            </div>

            <Pagination
              page={paged.page}
              pages={paged.pages}
              total={paged.total}
              from={paged.from}
              to={paged.to}
              basePath={`${base}/products`}
              searchParams={searchParams}
              hash="#list"
            />
          </>
        )}
      </section>
    </main>
  )
}
