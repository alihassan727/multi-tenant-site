import {
  getMonthlySales,
  getOrderTotals,
  getStatusBreakdown,
  getPaymentBreakdown,
  getTopProducts,
} from '../../backend/dashboard/get-analytics'
import { requireStore } from '../../backend/store/require-store'
import { formatPrice } from '../../backend/product/format-price'
import './Analytics.css'

// Store owner analytics: monthly graph, monthly totals, order status,
// payment methods and best selling products. Everything comes from
// loaders that filter by the owner's storeId.

function money(paisa) {
  return `Rs ${formatPrice(paisa)}`
}

// Short number for the label above each bar, for example 12.4k.
function shortMoney(paisa) {
  const rupees = Number(paisa || 0) / 100
  if (rupees === 0) return '0'
  if (rupees >= 1000000) return `${(rupees / 1000000).toFixed(1)}M`
  if (rupees >= 1000) return `${(rupees / 1000).toFixed(1)}k`
  return String(Math.round(rupees))
}

function percentChange(current, previous) {
  if (previous === 0) return current > 0 ? 'New this month' : 'No sales yet'
  const change = Math.round(((current - previous) / previous) * 100)
  if (change === 0) return 'Same as last month'
  return `${change > 0 ? '↑' : '↓'} ${Math.abs(change)}% vs last month`
}

function StatCard({ label, value, hint, error = false }) {
  return (
    <div className="an-stat">
      <p className="an-stat-label">{label}</p>
      <p className="an-stat-value">{value}</p>
      {hint ? (
        <p className={`an-stat-hint ${error ? 'is-error' : ''}`}>{hint}</p>
      ) : null}
    </div>
  )
}

function LoadError({ text }) {
  return <p className="an-empty is-error">{text}</p>
}

// Horizontal bar row used by status, payment and top product cards.
function BarRow({ label, sub, value, percent }) {
  return (
    <li className="an-row">
      <div className="an-row-head">
        <div className="an-row-title">
          <span className="an-row-name">{label}</span>
          {sub ? <span className="an-row-sub">{sub}</span> : null}
        </div>
        <span className="an-row-value">{value}</span>
      </div>
      <div className="an-bar-track" aria-hidden="true">
        <div
          className="an-bar-fill"
          style={{ width: `${Math.min(Math.max(percent, 0), 100)}%` }}
        />
      </div>
    </li>
  )
}

export default async function AnalyticsPage() {
  const { store } = await requireStore()

  const [monthly, totals, statuses, payments, topProducts] = await Promise.all([
    getMonthlySales(store.id),
    getOrderTotals(store.id),
    getStatusBreakdown(store.id),
    getPaymentBreakdown(store.id),
    getTopProducts(store.id),
  ])

  // Summary card values (only when the loaders worked).
  const buckets = monthly.ok ? monthly.data.buckets : []
  const monthTotals = monthly.ok ? monthly.data.totals : null
  const currentMonth = buckets.length ? buckets[buckets.length - 1] : null
  const lastMonth = buckets.length > 1 ? buckets[buckets.length - 2] : null
  const peakMonth = buckets.reduce(
    (best, bucket) => (!best || bucket.revenue > best.revenue ? bucket : best),
    null
  )

  const allTotals = totals.ok ? totals.data : null
  const statusTotal = statuses.ok
    ? statuses.data.reduce((sum, row) => sum + row.count, 0)
    : 0
  const paymentTotal = payments.ok
    ? payments.data.reduce((sum, row) => sum + row.revenue, 0)
    : 0
  const topMax = topProducts.ok
    ? topProducts.data.reduce(
        (max, row) => (row.revenue > max ? row.revenue : max),
        0
      )
    : 0

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Analytics</h1>
        <p className="dash-sub">
          Your sales, orders and best products at a glance.
        </p>
      </header>

      {/* Summary numbers */}
      <div className="an-stats">
        {monthly.ok && currentMonth && lastMonth ? (
          <>
            <StatCard
              label="This month's revenue"
              value={money(currentMonth.revenue)}
              hint={percentChange(currentMonth.revenue, lastMonth.revenue)}
            />
            <StatCard
              label="This month's orders"
              value={currentMonth.orders}
              hint={`Last month: ${lastMonth.orders}`}
            />
          </>
        ) : (
          <StatCard
            label="This month"
            value="—"
            hint="Could not load"
            error
          />
        )}

        {allTotals ? (
          <>
            <StatCard
              label="Average order value"
              value={money(allTotals.average)}
              hint="All time, cancelled excluded"
            />
            <StatCard
              label="Delivered orders"
              value={allTotals.delivered}
              hint={`of ${allTotals.allOrders} orders`}
            />
            <StatCard
              label="Cancelled orders"
              value={allTotals.cancelled}
              hint={
                allTotals.allOrders > 0
                  ? `${Math.round(
                      (allTotals.cancelled / allTotals.allOrders) * 100
                    )}% of all orders`
                  : 'No orders yet'
              }
            />
          </>
        ) : (
          <StatCard label="Totals" value="—" hint="Could not load" error />
        )}
      </div>

      {/* Monthly revenue graph */}
      <section className="ov-card an-card">
        <div className="ov-card-head">
          <h2 className="ov-card-title">Monthly revenue</h2>
          <span className="an-card-meta">
            {monthTotals ? `${money(monthTotals.revenue)} in the last 12 months` : ''}
          </span>
        </div>

        {!monthly.ok ? (
          <LoadError text="Could not load the monthly graph. Refresh the page to try again." />
        ) : !monthTotals || monthTotals.orders === 0 ? (
          <p className="an-empty">
            No orders yet. The monthly graph starts when customers buy.
          </p>
        ) : (
          <>
            <div className="an-chart-scroll">
              <div
                className="an-chart"
                role="img"
                aria-label={`Monthly revenue for the last 12 months. Peak month: ${
                  peakMonth && peakMonth.revenue > 0 ? peakMonth.monthName : 'none'
                }.`}
              >
                {buckets.map((month, index) => {
                  const max = peakMonth ? peakMonth.revenue : 0
                  const height =
                    max > 0 && month.revenue > 0
                      ? Math.max((month.revenue / max) * 100, 4)
                      : 0
                  const isCurrent = index === buckets.length - 1

                  return (
                    <div
                      className="an-chart-col"
                      key={month.key}
                      title={`${month.monthName}: ${money(month.revenue)} · ${
                        month.orders
                      } ${month.orders === 1 ? 'order' : 'orders'}`}
                    >
                      <span className="an-chart-value">
                        {month.revenue > 0 ? shortMoney(month.revenue) : ''}
                      </span>
                      <div className="an-chart-track">
                        <div
                          className={`an-chart-bar ${
                            isCurrent ? 'is-current' : ''
                          }`}
                          style={{ height: `${height}%` }}
                        />
                      </div>
                      <span
                        className={`an-chart-label ${
                          isCurrent ? 'is-current' : ''
                        }`}
                      >
                        {month.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            <p className="an-chart-note">
              Bars show money from COD and paid Safepay orders (cancelled
              orders are not counted). Newest month is on the right.
            </p>
          </>
        )}
      </section>

      {/* Monthly totals table */}
      <section className="ov-card an-card">
        <div className="ov-card-head">
          <h2 className="ov-card-title">Monthly totals</h2>
          <span className="an-card-meta">Last 12 months</span>
        </div>

        {!monthly.ok ? (
          <LoadError text="Could not load monthly totals. Refresh the page to try again." />
        ) : monthTotals.orders === 0 ? (
          <p className="an-empty">No orders in the last 12 months.</p>
        ) : (
          <div className="an-table-wrap">
            <table className="an-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Orders</th>
                  <th>Cancelled</th>
                  <th>Revenue</th>
                  <th>Avg. order</th>
                </tr>
              </thead>
              <tbody>
                {[...buckets].reverse().map((month, index) => {
                  const sold = month.orders - month.cancelled
                  const average = sold > 0 ? Math.round(month.revenue / sold) : 0
                  const isCurrent =
                    index === 0
                  return (
                    <tr key={month.key} className={isCurrent ? 'is-current' : ''}>
                      <td>
                        {month.monthName}
                        {isCurrent ? <span className="an-now">Now</span> : null}
                      </td>
                      <td>{month.orders}</td>
                      <td>{month.cancelled}</td>
                      <td>{money(month.revenue)}</td>
                      <td>{sold > 0 ? money(average) : '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Status and payment breakdown */}
      <div className="an-grid">
        <section className="ov-card an-card">
          <div className="ov-card-head">
            <h2 className="ov-card-title">Orders by status</h2>
            <span className="an-card-meta">All time</span>
          </div>

          {!statuses.ok ? (
            <LoadError text="Could not load order statuses." />
          ) : statusTotal === 0 ? (
            <p className="an-empty">No orders yet.</p>
          ) : (
            <ul className="an-rows">
              {statuses.data.map((row) => (
                <BarRow
                  key={row.status}
                  label={row.statusLabel}
                  value={row.count}
                  percent={(row.count / statusTotal) * 100}
                />
              ))}
            </ul>
          )}
        </section>

        <section className="ov-card an-card">
          <div className="ov-card-head">
            <h2 className="ov-card-title">Payment methods</h2>
            <span className="an-card-meta">Revenue, all time</span>
          </div>

          {!payments.ok ? (
            <LoadError text="Could not load payment methods." />
          ) : paymentTotal === 0 ? (
            <p className="an-empty">No sales yet.</p>
          ) : (
            <ul className="an-rows">
              {payments.data.map((row) => (
                <BarRow
                  key={row.method}
                  label={row.label}
                  sub={`${row.orders} ${row.orders === 1 ? 'order' : 'orders'}`}
                  value={money(row.revenue)}
                  percent={(row.revenue / paymentTotal) * 100}
                />
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Best selling products */}
      <section className="ov-card an-card">
        <div className="ov-card-head">
          <h2 className="ov-card-title">Top products</h2>
          <span className="an-card-meta">By revenue, cancelled excluded</span>
        </div>

        {!topProducts.ok ? (
          <LoadError text="Could not load top products." />
        ) : topProducts.data.length === 0 ? (
          <p className="an-empty">No products sold yet.</p>
        ) : (
          <ul className="an-rows">
            {topProducts.data.map((row, index) => (
              <BarRow
                key={`${row.name}-${row.variant}-${index}`}
                label={`${index + 1}. ${row.name}`}
                sub={
                  row.variant
                    ? `${row.variant} · ${row.quantity} sold`
                    : `${row.quantity} sold`
                }
                value={money(row.revenue)}
                percent={topMax > 0 ? (row.revenue / topMax) * 100 : 0}
              />
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
