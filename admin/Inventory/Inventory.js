import { Suspense, cache } from 'react'
import Link from 'next/link'
import StockUpdateForm from './StockUpdateForm'
import StockHistory from './StockHistory'
import CardError from '../Shimmer/CardError'
import {
  InventoryAlertsSkeleton,
  InventoryTableSkeleton,
  StockHistorySkeleton,
} from '../Shimmer/DashboardShimmer'
import { requireStore } from '../../backend/store/require-store'
import { getInventory } from '../../backend/inventory/get-inventory'
import { getStockHistory } from '../../backend/inventory/get-stock-history'
import { stockLevel, LOW_STOCK_LIMIT } from '../../backend/inventory/stock-level'
import { settleOne } from '../../backend/settle'
import Pagination from '../../shared/Pagination/Pagination'
import { paginate, readPage } from '../../backend/pagination'
import './Inventory.css'
import '../Products/Products.css'

// Two cards read the stock list, so the query runs once per request.
const loadInventory = cache((storeId) => settleOne(getInventory(storeId)))
const loadStockHistory = cache((storeId) =>
  settleOne(getStockHistory(storeId, { take: 20 }))
)

async function LowStockCard({ storeId }) {
  const result = await loadInventory(storeId)

  if (!result.ok) {
    return (
      <section className="dash-card inv-alert-card">
        <div className="inv-alert-head">
          <h2 className="inv-heading">Low stock</h2>
        </div>
        <CardError title="Could not load stock alerts." />
      </section>
    )
  }

  const alerts = result.data.filter(
    (product) => stockLevel(product.stock) !== 'ok'
  )

  return (
    <section className="dash-card inv-alert-card">
      <div className="inv-alert-head">
        <h2 className="inv-heading">Low stock</h2>
        <span className="inv-alert-count">{alerts.length}</span>
      </div>

      {alerts.length ? (
        <ul className="inv-alert-list">
          {alerts.map((product) => (
            <li className="inv-alert-row" key={product.id}>
              <div>
                <Link
                  className="inv-alert-name"
                  href={`/dashboard/products/${product.id}`}
                >
                  {product.name}
                </Link>
                <p className="inv-alert-meta">
                  {product.category ? product.category.name : 'No category'}
                </p>
              </div>
              <span className={`inv-badge is-${stockLevel(product.stock)}`}>
                {product.stock === 0
                  ? 'Out of stock'
                  : `${product.stock} left`}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="inv-quiet">
          All products have enough stock. No alert right now.
        </p>
      )}
    </section>
  )
}

async function AllStockCard({ storeId, page, searchParams }) {
  const result = await loadInventory(storeId)

  if (!result.ok) {
    return (
      <section className="dash-card">
        <div className="inv-table-head">
          <h2 className="inv-heading">All stock</h2>
        </div>
        <CardError title="Could not load stock." />
      </section>
    )
  }

  const products = result.data
  const totalPieces = products.reduce((sum, product) => sum + product.stock, 0)
  const paged = paginate(products, page, 10)

  return (
    <section className="dash-card">
      <div className="inv-table-head">
        <h2 className="inv-heading">All stock</h2>
        <p className="inv-quiet">
          {products.length === 1
            ? '1 product'
            : `${products.length} products`}
          {' · '}
          {totalPieces === 1 ? '1 piece' : `${totalPieces} pieces`} in total
        </p>
      </div>

      {products.length ? (
        <>
        <div className="inv-table-wrap">
          <table className="inv-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Level</th>
                <th>Set stock</th>
              </tr>
            </thead>
            <tbody>
              {paged.items.map((product) => {
                const level = stockLevel(product.stock)

                return (
                  <tr key={product.id}>
                    <td>
                      <div className="inv-product">
                        {product.imageUrl ? (
                          <img
                            className="products-thumb"
                            src={product.imageUrl}
                            alt=""
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <span className="products-thumb products-thumb-empty" />
                        )}
                        <Link
                          className="products-name"
                          href={`/dashboard/products/${product.id}`}
                        >
                          {product.name}
                        </Link>
                      </div>
                    </td>
                    <td>
                      {product.category ? (
                        product.category.name
                      ) : (
                        <span className="products-muted">—</span>
                      )}
                    </td>
                    <td className="inv-count">{product.stock}</td>
                    <td>
                      <span className={`inv-badge is-${level}`}>
                        {level === 'out'
                          ? 'Out'
                          : level === 'low'
                            ? 'Low'
                            : 'OK'}
                      </span>
                    </td>
                    <td>
                      <StockUpdateForm id={product.id} stock={product.stock} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <Pagination
          page={paged.page}
          pages={paged.pages}
          total={paged.total}
          from={paged.from}
          to={paged.to}
          basePath="/dashboard/inventory"
          searchParams={searchParams}
        />
        </>
      ) : (
        <div className="products-empty">
          <p className="products-empty-title">No products yet</p>
          <p className="products-empty-text">
            Add a product first, then set its stock here.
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
  )
}

async function StockHistoryCard({ storeId }) {
  const result = await loadStockHistory(storeId)

  return (
    <section className="dash-card inv-history-card">
      <h2 className="inv-heading">Stock history</h2>
      <p className="inv-history-sub">Last 20 changes of this store.</p>
      {result.ok ? (
        <StockHistory moves={result.data} />
      ) : (
        <CardError title="Could not load stock history." />
      )}
    </section>
  )
}

export default async function InventoryPage({ searchParams }) {
  const { store } = await requireStore()

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Inventory</h1>
        <p className="dash-sub">
          Stock of every product. Low stock means {LOW_STOCK_LIMIT} pieces or fewer.
        </p>
      </header>

      <Suspense fallback={<InventoryAlertsSkeleton />}>
        <LowStockCard storeId={store.id} />
      </Suspense>

      <Suspense fallback={<InventoryTableSkeleton />}>
        <AllStockCard
          storeId={store.id}
          page={readPage(searchParams)}
          searchParams={searchParams}
        />
      </Suspense>

      <Suspense fallback={<StockHistorySkeleton />}>
        <StockHistoryCard storeId={store.id} />
      </Suspense>
    </>
  )
}
