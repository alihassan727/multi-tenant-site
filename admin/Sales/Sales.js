import Link from 'next/link'
import SaleDeleteButton from './SaleDeleteButton'
import CardError from '../Shimmer/CardError'
import { requireStore } from '../../backend/store/require-store'
import { getSales } from '../../backend/sale/get-sales'
import { formatPrice } from '../../backend/product/format-price'
import { formatSaleRange, isSaleLive } from '../../backend/sale/sale-price'
import { settleOne } from '../../backend/settle'
import Pagination from '../../shared/Pagination/Pagination'
import { paginate, readPage } from '../../backend/pagination'
import './Sales.css'

export default async function SalesPage({ searchParams }) {
  const { store } = await requireStore()

  // Only this store's sales: the helper filters by storeId.
  const result = await settleOne(getSales(store.id))
  const sales = result.ok ? result.data : []
  const paged = paginate(sales, readPage(searchParams), 8)

  // Every product that sits in at least one sale.
  const onSale = new Set()
  sales.forEach((sale) => sale.products.forEach((p) => onSale.add(p.id)))

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Sales</h1>
        <p className="dash-sub">
          Put products on sale here. Each sale shows only the products you pick.
        </p>
      </header>

      <div className="sales-head">
        <p className="sales-count">
          {!result.ok
            ? ''
            : sales.length === 1
              ? '1 sale'
              : `${sales.length} sales`}
          {result.ok && onSale.size
            ? ` · ${onSale.size === 1 ? '1 product on sale' : `${onSale.size} products on sale`}`
            : ''}
        </p>
        <Link className="dash-button dash-button-primary" href="/dashboard/sales/new">
          Add sale
        </Link>
      </div>

      {!result.ok ? (
        <div className="sales-empty">
          <CardError title="Could not load sales." />
        </div>
      ) : sales.length ? (
        <>
        <ul className="sales-list">
          {paged.items.map((sale) => (
            <li className="sales-row" key={sale.id}>
              {sale.imageUrl ? (
                <img
                  className="sales-thumb"
                  src={sale.imageUrl}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <span className="sales-thumb is-empty" />
              )}

              <div className="sales-body">
                <p className="sales-title">{sale.title}</p>
                {sale.badge ? <p className="sales-badge">{sale.badge}</p> : null}
                {sale.description ? (
                  <p className="sales-desc">{sale.description}</p>
                ) : null}
                <p className="sales-meta">
                  {sale.discountPercent > 0
                    ? `${sale.discountPercent}% off · `
                    : ''}
                  {formatSaleRange(sale)}
                </p>

                {sale.products.length ? (
                  <ul className="sale-items">
                    {sale.products.map((product) => (
                      <li key={product.id}>
                        <Link
                          className="sale-item"
                          href={`/dashboard/products/${product.id}`}
                        >
                          {product.imageUrl ? (
                            <img
                              className="sale-item-thumb"
                              src={product.imageUrl}
                              alt=""
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            <span className="sale-item-thumb is-empty" />
                          )}
                          <span className="sale-item-body">
                            <span className="sale-item-name">{product.name}</span>
                            <span className="sale-item-price">
                              {formatPrice(product.price)}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="sale-items-empty">
                    No products picked yet.{' '}
                    <Link className="sales-link" href={`/dashboard/sales/${sale.id}/edit`}>
                      Add products
                    </Link>
                  </p>
                )}
              </div>

              <div className="sales-actions">
                <span
                  className={`sales-state ${isSaleLive(sale) ? 'is-on' : 'is-off'}`}
                >
                  {!sale.isActive
                    ? 'Hidden'
                    : isSaleLive(sale)
                      ? 'Live'
                      : 'Scheduled'}
                </span>
                <Link className="sales-link" href={`/dashboard/sales/${sale.id}/edit`}>
                  Edit
                </Link>
                <SaleDeleteButton id={sale.id} />
              </div>
            </li>
          ))}
        </ul>

        <Pagination
          page={paged.page}
          pages={paged.pages}
          total={paged.total}
          from={paged.from}
          to={paged.to}
          basePath="/dashboard/sales"
          searchParams={searchParams}
        />
        </>
      ) : (
        <div className="sales-empty">
          <p className="sales-empty-title">No sales yet</p>
          <p className="sales-empty-text">
            Add a sale, then pick the products you want to put on sale.
          </p>
        </div>
      )}
    </>
  )
}
