import Link from 'next/link'
import CardError from '../Shimmer/CardError'
import { requireStore } from '../../backend/store/require-store'
import { getOrders } from '../../backend/order/get-orders'
import {
  orderStatusLabel,
  ORDER_STATUSES,
} from '../../backend/order/order-status'
import { paymentStatusLabel } from '../../backend/payment/payment-labels'
import { formatPrice } from '../../backend/product/format-price'
import { settleOne } from '../../backend/settle'
import Pagination from '../../shared/Pagination/Pagination'
import { paginate, readPage } from '../../backend/pagination'
import './Orders.css'

// Special list filter: Safepay orders that still wait for money.
const AWAITING = 'AWAITING'

// Default list: COD orders and paid Safepay orders only.
// Unpaid Safepay orders live in "Awaiting payment".
function isDefaultVisible(order) {
  return order.paymentMethod === 'COD' || order.paymentStatus === 'PAID'
}

// Safepay orders with payment PENDING or FAILED, not cancelled yet.
function isAwaitingPayment(order) {
  return (
    order.paymentMethod === 'SAFEPAY' &&
    order.status !== 'CANCELLED' &&
    (order.paymentStatus === 'PENDING' || order.paymentStatus === 'FAILED')
  )
}

function formatDate(date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export default async function OrdersPage({ searchParams }) {
  const { store } = await requireStore()

  // Only this store's orders: the helper filters by storeId.
  const result = await settleOne(getOrders(store.id))
  const orders = result.ok ? result.data : []

  // Optional filter: /dashboard/orders?status=SHIPPED or ?status=AWAITING
  const active =
    searchParams.status === AWAITING
      ? AWAITING
      : typeof searchParams.status === 'string' &&
          ORDER_STATUSES.includes(searchParams.status)
        ? searchParams.status
        : ''

  const defaultOrders = orders.filter(isDefaultVisible)
  const awaitingOrders = orders.filter(isAwaitingPayment)
  const cancelledOrders = orders.filter((order) => order.status === 'CANCELLED')

  const visible =
    active === AWAITING
      ? awaitingOrders
      : active === 'CANCELLED'
        ? cancelledOrders
        : active
          ? defaultOrders.filter((order) => order.status === active)
          : defaultOrders

  const paged = paginate(visible, readPage(searchParams), 10)

  // Count per chip. Cancelled includes expired Safepay orders.
  const counts = ORDER_STATUSES.reduce((map, status) => {
    map[status] =
      status === 'CANCELLED'
        ? cancelledOrders.length
        : defaultOrders.filter((order) => order.status === status).length
    return map
  }, {})

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Orders</h1>
        <p className="dash-sub">Every order of this store. Open one to see all details.</p>
      </header>

      <section className="dash-card">
        {!result.ok ? (
          <CardError title="Could not load orders." />
        ) : (
          <>
            <div className="orders-filter">
              <Link
                className={`orders-chip ${active ? '' : 'is-active'}`}
                href="/dashboard/orders"
              >
                All ({defaultOrders.length})
              </Link>
              <Link
                className={`orders-chip ${active === AWAITING ? 'is-active' : ''}`}
                href={`/dashboard/orders?status=${AWAITING}`}
              >
                Awaiting payment ({awaitingOrders.length})
              </Link>
              {ORDER_STATUSES.map((status) => (
                <Link
                  key={status}
                  className={`orders-chip ${active === status ? 'is-active' : ''}`}
                  href={`/dashboard/orders?status=${status}`}
                >
                  {orderStatusLabel(status)} ({counts[status] || 0})
                </Link>
              ))}
            </div>

            {visible.length ? (
              <>
              <div className="orders-table-wrap">
                <table className="orders-table">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th aria-label="Actions" />
                    </tr>
                  </thead>
                  <tbody>
                    {paged.items.map((order) => {
                      const pieces = order.items.reduce(
                        (sum, item) => sum + item.quantity,
                        0
                      )

                      return (
                        <tr key={order.id}>
                          <td>
                            <Link
                              className="orders-number-link"
                              href={`/dashboard/orders/${order.id}`}
                            >
                              #{order.orderNumber}
                            </Link>
                            <p className="orders-date">
                              {formatDate(order.createdAt)}
                            </p>
                            {order.paidAfterExpiry ? (
                              <p className="orders-review-flag">
                                Paid after expiry — needs review
                              </p>
                            ) : null}
                          </td>
                          <td>
                            <p className="orders-customer">
                              {order.customerName}
                            </p>
                            <p className="orders-contact">
                              {order.customerPhone}
                            </p>
                          </td>
                          <td>{pieces}</td>
                          <td className="orders-total">
                            {formatPrice(order.total)}
                          </td>
                          <td>
                            <span
                              className={`order-pill is-${order.status.toLowerCase()}`}
                            >
                              {orderStatusLabel(order.status)}
                            </span>
                            {isAwaitingPayment(order) ? (
                              <p className="orders-pay-state">
                                Payment: {paymentStatusLabel(order.paymentStatus)}
                              </p>
                            ) : null}
                          </td>
                          <td>
                            <Link
                              className="orders-link"
                              href={`/dashboard/orders/${order.id}`}
                            >
                              View
                            </Link>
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
                basePath="/dashboard/orders"
                searchParams={searchParams}
              />
              </>
            ) : (
              <div className="orders-empty">
                <p className="orders-empty-title">
                  {active === AWAITING
                    ? 'No orders awaiting payment'
                    : active
                      ? 'No orders with this status'
                      : 'No orders yet'}
                </p>
                <p className="orders-empty-text">
                  {active === AWAITING
                    ? 'Unpaid Safepay orders inside their 15 minute window show here.'
                    : active
                      ? 'Pick another status, or show all orders.'
                      : 'Orders will appear here when customers buy from your store.'}
                </p>
              </div>
            )}
          </>
        )}
      </section>
    </>
  )
}
