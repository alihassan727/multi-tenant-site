import { notFound } from 'next/navigation'
import DeliveryDateForm from './DeliveryDateForm'
import TrackingUpdateForm from './TrackingUpdateForm'
import OrderTimeline from '../../shared/OrderTimeline/OrderTimeline'
import { requireStore } from '../../backend/store/require-store'
import { getOrder } from '../../backend/order/get-order'
import { formatPrice } from '../../backend/product/format-price'
import { paymentMethodLabel, paymentStatusLabel } from '../../backend/payment/payment-labels'
import './Orders.css'
import '../Products/Products.css'
import '../Products/ProductOptions.css'
import '../../shared/ImagePicker/ImagePicker.css'
import '../../shared/OrderTimeline/OrderTimeline.css'

function formatDate(date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

// YYYY-MM-DD for the date input, or an empty string.
function toDateInput(value) {
  if (!value) return ''
  return new Date(value).toISOString().slice(0, 10)
}

export default async function OrderPage({ params }) {
  const { store } = await requireStore()

  // Only an order of THIS store is found.
  const order = await getOrder(store.id, params.id)
  if (!order) notFound()

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Order #{order.orderNumber}</h1>
        <p className="dash-sub">{formatDate(order.createdAt)}</p>
      </header>

      {order.paidAfterExpiry ? (
        <div className="order-review-alert" role="alert">
          <p className="order-review-title">
            Paid after expiry — needs manual review/refund
          </p>
          <p className="order-review-text">
            This order was cancelled when the 15 minute payment window expired
            and its stock was returned. A verified payment arrived later. Refund
            the customer, or fulfil the order manually if stock is available.
          </p>
        </div>
      ) : null}

      <div className="order-grid">
        <section className="order-block">
          <h2 className="order-block-title">Items</h2>

          <table className="order-items">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Qty</th>
                <th className="order-item-money">Line total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <p className="order-item-name">{item.name}</p>
                    {item.variant ? (
                      <p className="order-item-variant">{item.variant}</p>
                    ) : null}
                  </td>
                  <td className="order-item-money">{formatPrice(item.price)}</td>
                  <td>{item.quantity}</td>
                  <td className="order-item-money">
                    {formatPrice(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="order-summary">
            <div className="order-summary-row">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="order-summary-row">
              <span>Delivery</span>
              <span>
                {order.deliveryCharge > 0
                  ? formatPrice(order.deliveryCharge)
                  : 'Free'}
              </span>
            </div>
          </div>
          <div className="order-total-row">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </section>

        <section className="order-block">
          <h2 className="order-block-title">Customer</h2>
          <p className="order-info">{order.customerName}</p>
          <p className="order-info">{order.customerPhone}</p>
          {order.customerEmail ? (
            <p className="order-info">{order.customerEmail}</p>
          ) : null}
          <p className="order-info">{order.address}</p>
          {order.note ? <p className="order-info">Note: {order.note}</p> : null}
        </section>

        <section className="order-block">
          <h2 className="order-block-title">Payment</h2>
          <p className="order-info">{paymentMethodLabel(order.paymentMethod)}</p>
          <p className="order-info">
            Status: {paymentStatusLabel(order.paymentStatus)}
          </p>
          {order.paidAt ? (
            <p className="order-info">Paid on {formatDate(order.paidAt)}</p>
          ) : null}
          {order.paymentMethod === 'SAFEPAY' && order.paymentExpiresAt ? (
            <p className="order-info">
              Payment window ends: {formatDate(order.paymentExpiresAt)}
            </p>
          ) : null}
          {order.paidAfterExpiry ? (
            <p className="order-review-note">
              Paid after expiry — flagged for manual review/refund
            </p>
          ) : null}
          {order.safepayTracker ? (
            <p className="order-pay-tracker">Tracker: {order.safepayTracker}</p>
          ) : null}
        </section>

        <section className="order-block">
          <h2 className="order-block-title">Add tracking update</h2>
          <TrackingUpdateForm orderId={order.id} status={order.status} />
          <div className="order-divider" />
          <DeliveryDateForm
            orderId={order.id}
            value={toDateInput(order.expectedDeliveryAt)}
          />
        </section>

        <section className="order-block">
          <h2 className="order-block-title">Timeline</h2>
          <OrderTimeline events={order.events} editable />
        </section>
      </div>
    </>
  )
}
