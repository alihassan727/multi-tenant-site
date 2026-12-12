import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getStoreBySlug } from '../../../../../backend/store/get-store-by-slug'
import { getCurrentCustomer } from '../../../../../backend/customer/get-current-customer'
import { getCustomerOrders } from '../../../../../backend/order/get-customer-orders'
import { formatDate } from '../../../../../backend/order/format-date'
import {
  orderStatusLabel,
  ORDER_STEPS,
} from '../../../../../backend/order/order-status'
import OrderTimeline from '../../../../../Component/OrderTimeline/OrderTimeline'
import '../../../../../Component-CSS/OrderTimeline.css'

// Fallback for old orders that have no timeline entries yet.
function DeliverySteps({ status }) {
  const current = ORDER_STEPS.indexOf(status)

  return (
    <ol className="cdash-steps">
      {ORDER_STEPS.map((step, index) => (
        <li
          key={step}
          className={`cdash-step${index <= current ? ' is-done' : ''}`}
        >
          <span className="cdash-step-dot" />
          <span className="cdash-step-label">{orderStatusLabel(step)}</span>
        </li>
      ))}
    </ol>
  )
}

function TrackingCard({ store, order }) {
  return (
    <div className="cdash-track">
      <div className="cdash-track-head">
        <Link className="cdash-link cdash-order-number" href={`/store/${store.slug}/order/${order.id}`}>
          #{order.orderNumber}
        </Link>
        <span className="cdash-pill">{orderStatusLabel(order.status)}</span>
      </div>
      <p className="cdash-muted">{formatDate(order.createdAt)}</p>

      {order.expectedDeliveryAt && order.status !== 'CANCELLED' ? (
        <p className="cdash-track-line">
          Expected by {formatDate(order.expectedDeliveryAt)}
        </p>
      ) : null}

      {order.events.length ? (
        <div className="cdash-timeline">
          <OrderTimeline events={order.events} />
        </div>
      ) : (
        <DeliverySteps status={order.status} />
      )}
    </div>
  )
}

// Order tracking: separate lists for orders on the way and delivered orders.
export default async function CustomerTrackingPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  const customer = await getCurrentCustomer(store.id)
  if (!customer) return null

  const orders = await getCustomerOrders(store.id, customer.id)

  const pending = orders.filter(
    (order) =>
      order.status === 'PENDING' ||
      order.status === 'CONFIRMED' ||
      order.status === 'PACKED' ||
      order.status === 'SHIPPED'
  )
  const delivered = orders.filter((order) => order.status === 'DELIVERED')
  const cancelled = orders.filter((order) => order.status === 'CANCELLED')

  return (
    <>
      <div className="cdash-card">
        <h1 className="cdash-title">Order tracking</h1>
        <p className="cdash-text">Follow your orders from pending to delivered.</p>
      </div>

      <div className="cdash-card">
        <h2 className="cdash-subtitle">Pending and on the way</h2>
        {pending.length ? (
          <div className="cdash-track-list">
            {pending.map((order) => (
              <TrackingCard key={order.id} store={store} order={order} />
            ))}
          </div>
        ) : (
          <p className="cdash-text">No pending orders.</p>
        )}
      </div>

      <div className="cdash-card">
        <h2 className="cdash-subtitle">Delivered</h2>
        {delivered.length ? (
          <div className="cdash-track-list">
            {delivered.map((order) => (
              <TrackingCard key={order.id} store={store} order={order} />
            ))}
            <Link className="cdash-link cdash-more" href={`/store/${store.slug}/account/reviews`}>
              Write a review for a delivered product →
            </Link>
          </div>
        ) : (
          <p className="cdash-text">No delivered orders yet.</p>
        )}
      </div>

      {cancelled.length ? (
        <div className="cdash-card">
          <h2 className="cdash-subtitle">Cancelled</h2>
          <div className="cdash-track-list">
            {cancelled.map((order) => (
              <TrackingCard key={order.id} store={store} order={order} />
            ))}
          </div>
        </div>
      ) : null}
    </>
  )
}
