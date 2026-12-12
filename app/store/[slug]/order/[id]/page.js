import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getStoreBySlug } from '../../../../../backend/store/get-store-by-slug'
import { getOrder } from '../../../../../backend/order/get-order'
import { formatPrice } from '../../../../../backend/product/format-price'
import { formatDate } from '../../../../../backend/order/format-date'
import { orderStatusLabel, ORDER_STEPS } from '../../../../../backend/order/order-status'
import StorefrontNav from '../../../../../Component/StorefrontNav/StorefrontNav'
import OrderTimeline from '../../../../../Component/OrderTimeline/OrderTimeline'
import '../../../../../Component-CSS/StorefrontOrder.css'
import '../../../../../Component-CSS/StorefrontNav.css'
import '../../../../../Component-CSS/OrderTimeline.css'

export default async function CustomerOrderPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  const order = await getOrder(store.id, params.id)
  if (!order) notFound()

  const base = `/store/${store.slug}`

  return (
    <main className="storefront">
      <div className="storefront-shell">
        <StorefrontNav store={store} />

        <div className="sfo-card">
          <h1 className="sfo-title">Order #{order.orderNumber}</h1>
          <p className="sfo-sub">
            Placed on {formatDate(order.createdAt)}
          </p>

          <span className="sfo-pill">{orderStatusLabel(order.status)}</span>

          {order.expectedDeliveryAt && order.status !== 'CANCELLED' ? (
            <div className="sfo-est">
              <p className="sfo-est-label">Estimated delivery</p>
              <p className="sfo-est-date">
                Expected by {formatDate(order.expectedDeliveryAt)}
              </p>
            </div>
          ) : null}

          {order.events.length ? (
            <div className="sfo-block">
              <h2>Delivery timeline</h2>
              <OrderTimeline events={order.events} />
            </div>
          ) : order.status !== 'CANCELLED' ? (
            <ol className="sfo-steps">
              {ORDER_STEPS.map((step, index) => (
                <li
                  key={step}
                  className={`sfo-step${
                    index <= ORDER_STEPS.indexOf(order.status) ? ' is-done' : ''
                  }`}
                >
                  <span className="sfo-step-dot" />
                  {orderStatusLabel(step)}
                </li>
              ))}
            </ol>
          ) : null}

          <table className="sfo-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.name}
                    {item.variant ? (
                      <div style={{ color: 'var(--muted)', fontSize: 12.5 }}>
                        {item.variant}
                      </div>
                    ) : null}
                  </td>
                  <td>{item.quantity}</td>
                  <td>{formatPrice(item.price * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="sfo-total">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>

          <div className="sfo-block">
            <h2>Customer</h2>
            <p className="sfo-info">{order.customerName}</p>
            <p className="sfo-info">{order.customerPhone}</p>
            {order.customerEmail ? (
              <p className="sfo-info">{order.customerEmail}</p>
            ) : null}
            <p className="sfo-info">{order.address}</p>
            {order.note ? <p className="sfo-info">Note: {order.note}</p> : null}
          </div>

          <Link className="sfo-back" href={`${base}/account/reviews`}>
            {order.status === 'DELIVERED' ? 'Write a review →' : 'My reviews →'}
          </Link>
          <Link className="sfo-back" href={`${base}/account/tracking`}>
            My orders →
          </Link>
          <Link className="sfo-back" href={base}>
            ← Back to store
          </Link>
        </div>
      </div>
    </main>
  )
}
