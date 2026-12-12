import Link from 'next/link'
import { formatPrice } from '../../backend/product/format-price'
import { orderStatusLabel } from '../../backend/order/order-status'

// Small number cards at the top of the dashboard.
function StatCard({ label, value, hint }) {
  return (
    <div className="ov-stat">
      <p className="ov-stat-label">{label}</p>
      <p className="ov-stat-value">{value}</p>
      {hint ? <p className="ov-stat-hint">{hint}</p> : null}
    </div>
  )
}

function formatDate(date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
  }).format(date)
}

// Shows the store numbers and the newest orders.
export default function OverviewStats({ stats }) {
  const {
    productCount,
    orderCount,
    revenue,
    todaySales,
    todayOrders,
    pendingOrders,
    recentOrders,
  } = stats

  return (
    <>
      <div className="ov-stats">
        <StatCard label="Total revenue" value={formatPrice(revenue)} />
        <StatCard label="Total orders" value={orderCount} />
        <StatCard
          label="Today's sales"
          value={formatPrice(todaySales)}
          hint={todayOrders === 1 ? '1 order today' : `${todayOrders} orders today`}
        />
        <StatCard
          label="Pending orders"
          value={pendingOrders}
          hint={pendingOrders ? 'Need your action' : 'All done'}
        />
        <StatCard label="Products" value={productCount} />
      </div>

      <section className="ov-card">
        <div className="ov-card-head">
          <h2 className="ov-card-title">Recent orders</h2>
          <Link className="ov-card-link" href="/dashboard/orders">
            All orders
          </Link>
        </div>

        {recentOrders.length ? (
          <ul className="ov-orders">
            {recentOrders.map((order) => {
              const pieces = order.items.reduce(
                (sum, item) => sum + item.quantity,
                0
              )

              return (
                <li className="ov-order" key={order.id}>
                  <Link
                    className="ov-order-main"
                    href={`/dashboard/orders/${order.id}`}
                  >
                    <span className="ov-order-number">#{order.orderNumber}</span>
                    <span className="ov-order-customer">
                      {order.customerName}
                    </span>
                    <span className="ov-order-meta">
                      {formatDate(order.createdAt)} ·{' '}
                      {pieces === 1 ? '1 item' : `${pieces} items`}
                    </span>
                  </Link>

                  <span className="ov-order-side">
                    <span className="ov-order-total">
                      {formatPrice(order.total)}
                    </span>
                    <span
                      className={`ov-pill is-${order.status.toLowerCase()}`}
                    >
                      {orderStatusLabel(order.status)}
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="ov-empty">
            No orders yet. They will show here when customers buy.
          </p>
        )}
      </section>
    </>
  )
}
