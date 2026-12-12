import Link from 'next/link'
import StockUpdateForm from '../../../Component/StockUpdateForm/StockUpdateForm'
import StockHistory from '../../../Component/StockHistory/StockHistory'
import { requireStore } from '../../../backend/store/require-store'
import { getInventory } from '../../../backend/inventory/get-inventory'
import { getStockHistory } from '../../../backend/inventory/get-stock-history'
import { stockLevel, LOW_STOCK_LIMIT } from '../../../backend/inventory/stock-level'
import '../../../Component-CSS/Inventory.css'
import '../../../Component-CSS/Products.css'

export const metadata = {
  title: 'Inventory',
}

export default async function InventoryPage() {
  const { store } = await requireStore()

  // Only this store's products and history: the helpers filter by storeId.
  const [products, moves] = await Promise.all([
    getInventory(store.id),
    getStockHistory(store.id, { take: 20 }),
  ])

  const alerts = products.filter((product) => stockLevel(product.stock) !== 'ok')
  const totalPieces = products.reduce((sum, product) => sum + product.stock, 0)

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Inventory</h1>
        <p className="dash-sub">
          Stock of every product. Low stock means {LOW_STOCK_LIMIT} pieces or fewer.
        </p>
      </header>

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
                <span
                  className={`inv-badge is-${stockLevel(product.stock)}`}
                >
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
                {products.map((product) => {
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

      <section className="dash-card inv-history-card">
        <h2 className="inv-heading">Stock history</h2>
        <p className="inv-history-sub">Last 20 changes of this store.</p>
        <StockHistory moves={moves} />
      </section>
    </>
  )
}
