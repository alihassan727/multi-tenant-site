import { notFound } from 'next/navigation'
import DeliveryDateForm from '../../../../Component/DeliveryDateForm/DeliveryDateForm'
import TrackingUpdateForm from '../../../../Component/TrackingUpdateForm/TrackingUpdateForm'
import OrderTimeline from '../../../../Component/OrderTimeline/OrderTimeline'
import { requireStore } from '../../../../backend/store/require-store'
import { getOrder } from '../../../../backend/order/get-order'
import { formatPrice } from '../../../../backend/product/format-price'
import '../../../../Component-CSS/Orders.css'
import '../../../../Component-CSS/Products.css'
import '../../../../Component-CSS/ProductOptions.css'
import '../../../../Component-CSS/ImagePicker.css'
import '../../../../Component-CSS/OrderTimeline.css'

export const metadata = {
  title: 'Order',
}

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
          <h2 className="order-block-title">Add tracking update</h2>
          <p className="order-status-note">
            Current status: {order.status.toLowerCase()}
          </p>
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
