import Link from 'next/link'
import SaleDeleteButton from '../../../Component/SaleDeleteButton/SaleDeleteButton'
import { requireStore } from '../../../backend/store/require-store'
import { getSales } from '../../../backend/sale/get-sales'
import '../../../Component-CSS/Sales.css'

export const metadata = {
  title: 'Sales',
}

export default async function SalesPage() {
  const { store } = await requireStore()

  // Only this store's sales: the helper filters by storeId.
  const sales = await getSales(store.id)

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Sales</h1>
        <p className="dash-sub">
          Sale cards for the home page, for example &quot;Winter clearance&quot;.
        </p>
      </header>

      <div className="sales-head">
        <p className="sales-count">
          {sales.length === 1 ? '1 sale' : `${sales.length} sales`}
        </p>
        <Link className="dash-button dash-button-primary" href="/dashboard/sales/new">
          Add sale
        </Link>
      </div>

      {sales.length ? (
        <ul className="sales-list">
          {sales.map((sale) => (
            <li className="sales-row" key={sale.id}>
              {sale.imageUrl ? (
                <img className="sales-thumb" src={sale.imageUrl} alt="" />
              ) : (
                <span className="sales-thumb is-empty" />
              )}

              <div className="sales-body">
                <p className="sales-title">{sale.title}</p>
                {sale.badge ? <p className="sales-badge">{sale.badge}</p> : null}
                {sale.description ? (
                  <p className="sales-desc">{sale.description}</p>
                ) : null}
              </div>

              <div className="sales-actions">
                <span
                  className={`sales-state ${sale.isActive ? 'is-on' : 'is-off'}`}
                >
                  {sale.isActive ? 'Live' : 'Hidden'}
                </span>
                <Link className="sales-link" href={`/dashboard/sales/${sale.id}/edit`}>
                  Edit
                </Link>
                <SaleDeleteButton id={sale.id} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="sales-empty">
          <p className="sales-empty-title">No sales yet</p>
          <p className="sales-empty-text">
            Add a sale to show a discount card on your home page.
          </p>
        </div>
      )}
    </>
  )
}
