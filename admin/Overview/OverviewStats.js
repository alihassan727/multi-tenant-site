import Link from 'next/link'

// Presentational pieces of the overview page. The page loads the data.

export function StatCard({ label, value, hint, error = false }) {
  return (
    <div className="ov-stat">
      <p className="ov-stat-label">{label}</p>
      <p className="ov-stat-value">{value}</p>
      {hint ? (
        <p className={`ov-stat-hint ${error ? 'is-error' : ''}`}>{hint}</p>
      ) : null}
    </div>
  )
}

// Orders arrive as plain text fields, ready to show.
export function RecentOrdersCard({ orders }) {
  return (
    <section className="ov-card">
      <div className="ov-card-head">
        <h2 className="ov-card-title">Recent orders</h2>
        <Link className="ov-card-link" href="/dashboard/orders">
          All orders
        </Link>
      </div>

      {orders.length ? (
        <ul className="ov-orders">
          {orders.map((order) => (
            <li className="ov-order" key={order.id}>
              <Link
                className="ov-order-main"
                href={`/dashboard/orders/${order.id}`}
              >
                <span className="ov-order-number">#{order.orderNumber}</span>
                <span className="ov-order-customer">{order.customerName}</span>
                <span className="ov-order-meta">
                  {order.dateLabel} · {order.itemsLabel}
                </span>
              </Link>

              <span className="ov-order-side">
                <span className="ov-order-total">{order.totalLabel}</span>
                <span className={`ov-pill is-${order.status}`}>
                  {order.statusLabel}
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ov-empty">
          No orders yet. They will show here when customers buy.
        </p>
      )}
    </section>
  )
}

export function RecentOrdersError() {
  return (
    <section className="ov-card">
      <div className="ov-card-head">
        <h2 className="ov-card-title">Recent orders</h2>
        <Link className="ov-card-link" href="/dashboard/orders">
          All orders
        </Link>
      </div>
      <p className="ov-empty is-error">
        Could not load recent orders. Refresh the page to try again.
      </p>
    </section>
  )
}
