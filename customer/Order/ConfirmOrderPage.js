import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getStoreBySlug } from '../../backend/store/get-store-by-slug'
import { getOrderByConfirmToken } from '../../backend/order/get-order'
import { formatPrice } from '../../backend/product/format-price'
import { formatDate } from '../../backend/order/format-date'
import { expireCodOrderIfDue } from '../../backend/order/expire-cod-orders'
import StorefrontNav from '../StorefrontNav/StorefrontNav'
import { storeThemeStyle } from '../StorefrontTheme/StorefrontTheme'
import ConfirmOrderButton from './ConfirmOrderButton'
import './StorefrontOrder.css'
import '../StorefrontNav/StorefrontNav.css'

// Page opened from the COD confirmation email link.
// Shows the order summary and the Confirm Order button.
export default async function ConfirmOrderPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  const token = String(params.token || '')
  let order = await getOrderByConfirmToken(store.id, token)
  if (!order) notFound()

  // Lazy expiry: cancel the order when its 24 hour window passed, even if
  // the cron has not run yet. Then reload to show the cancelled state.
  if (order.paymentMethod === 'COD' && order.status === 'PENDING') {
    const expiry = await expireCodOrderIfDue(store.id, order.id)
    if (expiry.cancelled) {
      order = await getOrderByConfirmToken(store.id, token)
      if (!order) notFound()
    }
  }

  const isCod = order.paymentMethod === 'COD'
  const isPending = order.status === 'PENDING'
  const guestToken =
    !order.customerId && order.trackingToken ? order.trackingToken : ''
  const orderUrl = `/store/${store.slug}/order/${order.id}${
    guestToken ? `?token=${encodeURIComponent(guestToken)}` : ''
  }`
  const base = `/store/${store.slug}`

  return (
    <main className="storefront" style={storeThemeStyle(store)}>
      <div className="storefront-shell">
        <StorefrontNav store={store} />

        <div className="sfo-card">
          <h1 className="sfo-title">Confirm your order #{order.orderNumber}</h1>
          <p className="sfo-sub">Placed on {formatDate(order.createdAt)}</p>

          {!isCod ? (
            <div className="sfo-pay-box">
              <p className="sfo-pay-note">This confirmation link is not valid for this order.</p>
            </div>
          ) : null}

          {isCod && order.status === 'CONFIRMED' ? (
            <>
              <div className="sfo-paid">
                <p className="sfo-paid-title">Order confirmed</p>
                <p className="sfo-paid-text">
                  Thank you! Your order #{order.orderNumber} is confirmed. The store
                  will prepare it for delivery.
                </p>
              </div>
              <Link className="sfo-back" href={orderUrl}>
                View order →
              </Link>
            </>
          ) : null}

          {isCod && order.status === 'CANCELLED' ? (
            <>
              <div className="sfo-pay-box">
                <p className="sfo-pay-note">
                  The confirmation window has expired or this order was cancelled.
                  The order is cancelled and the items were returned to stock.
                </p>
              </div>
              <Link className="sfo-back" href={base}>
                ← Back to store
              </Link>
            </>
          ) : null}

          {isCod && order.status !== 'PENDING' && order.status !== 'CONFIRMED' && order.status !== 'CANCELLED' ? (
            <>
              <div className="sfo-pay-box">
                <p className="sfo-pay-note">This order can no longer be confirmed.</p>
              </div>
              <Link className="sfo-back" href={orderUrl}>
                View order →
              </Link>
            </>
          ) : null}

          {isCod && isPending ? (
            <>
              <div className="sfo-pay-box">
                <p className="sfo-pay-confirm">Please confirm your order</p>
                <p className="sfo-pay-hint">
                  Press the button below to confirm. The store starts preparing your
                  order after you confirm.
                  {order.confirmExpiresAt
                    ? ` Confirm by ${formatDate(order.confirmExpiresAt)}.`
                    : ''}
                </p>
                <div style={{ marginTop: 12 }}>
                  <ConfirmOrderButton
                    storeSlug={store.slug}
                    token={token}
                    orderUrl={orderUrl}
                  />
                </div>
              </div>

              <table className="sfo-table" style={{ marginTop: 18 }}>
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

              <div className="sfo-lines">
                <div className="sfo-line">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                <div className="sfo-line">
                  <span>Delivery</span>
                  <span>
                    {order.deliveryCharge > 0
                      ? formatPrice(order.deliveryCharge)
                      : 'Free'}
                  </span>
                </div>
              </div>
              <div className="sfo-total">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
              <p className="sfo-sub">Pay cash when the order arrives.</p>

              <div className="sfo-block">
                <h2>Delivery address</h2>
                <p className="sfo-info">{order.customerName}</p>
                <p className="sfo-info">{order.customerPhone}</p>
                <p className="sfo-info">{order.address}</p>
                {order.note ? <p className="sfo-info">Note: {order.note}</p> : null}
              </div>
            </>
          ) : null}

          <Link className="sfo-back" href={base}>
            ← Back to store
          </Link>
        </div>
      </div>
    </main>
  )
}
