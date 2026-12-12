import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getStoreBySlug } from '../../../../backend/store/get-store-by-slug'
import { getCurrentCustomer } from '../../../../backend/customer/get-current-customer'
import { getCustomerOrders } from '../../../../backend/order/get-customer-orders'
import { getCustomerReviews } from '../../../../backend/review/get-customer-reviews'
import { getCustomerTickets } from '../../../../backend/ticket/get-customer-tickets'
import { formatPrice } from '../../../../backend/product/format-price'
import { formatDate } from '../../../../backend/order/format-date'
import { orderStatusLabel } from '../../../../backend/order/order-status'
import CustomerLogoutButton from '../../../../Component/CustomerLogoutButton/CustomerLogoutButton'

// Account overview: customer details, short numbers and the latest orders.
export default async function CustomerAccountPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  const customer = await getCurrentCustomer(store.id)
  if (!customer) return null

  const [orders, reviews, tickets] = await Promise.all([
    getCustomerOrders(store.id, customer.id),
    getCustomerReviews(store.id, customer.id),
    getCustomerTickets(store.id, customer.id),
  ])

  const base = `/store/${store.slug}/account`
  const inProgress = orders.filter(
    (order) => order.status !== 'DELIVERED' && order.status !== 'CANCELLED'
  )
  const openTickets = tickets.filter((ticket) => ticket.status === 'OPEN')

  return (
    <>
      <div className="cdash-card">
        <h1 className="cdash-title">Hi, {customer.fullName}</h1>
        <p className="cdash-text">Your account at {store.name}.</p>

        <div className="cdash-row">
          <span className="cdash-label">Email</span>
          <span className="cdash-value">{customer.email}</span>
        </div>
        {customer.phone ? (
          <div className="cdash-row">
            <span className="cdash-label">Phone</span>
            <span className="cdash-value">{customer.phone}</span>
          </div>
        ) : null}
      </div>

      <div className="cdash-stats">
        <Link className="cdash-stat" href={`${base}/orders`}>
          <span className="cdash-stat-number">{orders.length}</span>
          <span className="cdash-stat-label">Orders</span>
        </Link>
        <Link className="cdash-stat" href={`${base}/tracking`}>
          <span className="cdash-stat-number">{inProgress.length}</span>
          <span className="cdash-stat-label">In progress</span>
        </Link>
        <Link className="cdash-stat" href={`${base}/reviews`}>
          <span className="cdash-stat-number">{reviews.length}</span>
          <span className="cdash-stat-label">Reviews</span>
        </Link>
        <Link className="cdash-stat" href={`${base}/tickets`}>
          <span className="cdash-stat-number">{openTickets.length}</span>
          <span className="cdash-stat-label">Open tickets</span>
        </Link>
      </div>

      <div className="cdash-card">
        <h2 className="cdash-subtitle">Latest orders</h2>

        {orders.length ? (
          <ul className="cdash-list">
            {orders.slice(0, 3).map((order) => (
              <li key={order.id} className="cdash-order">
                <div className="cdash-order-main">
                  <Link
                    className="cdash-link"
                    href={`/store/${store.slug}/order/${order.id}`}
                  >
                    #{order.orderNumber}
                  </Link>
                  <span className="cdash-muted">{formatDate(order.createdAt)}</span>
                </div>
                <span className="cdash-pill">{orderStatusLabel(order.status)}</span>
                <span className="cdash-order-total">{formatPrice(order.total)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="cdash-text">
            No orders yet.{' '}
            <Link className="cdash-link" href={`/store/${store.slug}`}>
              Go to the store
            </Link>
            .
          </p>
        )}

        {orders.length > 3 ? (
          <Link className="cdash-link cdash-more" href={`${base}/orders`}>
            See all orders →
          </Link>
        ) : null}
      </div>

      <CustomerLogoutButton storeSlug={store.slug} />
    </>
  )
}
