import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getStoreBySlug } from '../../backend/store/get-store-by-slug'
import { getOrder } from '../../backend/order/get-order'
import { getCurrentUser } from '../../backend/auth/get-current-user'
import { getCurrentCustomer } from '../../backend/customer/get-current-customer'
import { formatPrice } from '../../backend/product/format-price'
import { formatDate } from '../../backend/order/format-date'
import { orderStatusLabel, ORDER_STEPS } from '../../backend/order/order-status'
import StorefrontNav from '../StorefrontNav/StorefrontNav'
import { storeThemeStyle } from '../StorefrontTheme/StorefrontTheme'
import { paymentMethodLabel, paymentStatusLabel } from '../../backend/payment/payment-labels'
import {
  paymentDeadline,
  expireOrderIfDue,
} from '../../backend/payment/expire-safepay-orders'
import OrderTimeline from '../../shared/OrderTimeline/OrderTimeline'
import CancelOrderButton from './CancelOrderButton'
import PayNowButton from './PayNowButton'
import PaymentPoller from './PaymentPoller'
import PaymentCountdown from './PaymentCountdown'
import './StorefrontOrder.css'
import '../StorefrontNav/StorefrontNav.css'
import '../../shared/OrderTimeline/OrderTimeline.css'

export default async function CustomerOrderPage({ params, searchParams }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  let order = await getOrder(store.id, params.id)
  if (!order) notFound()

  const token = typeof searchParams?.token === 'string' ? searchParams.token : ''

  const paymentCancelled = searchParams?.payment === 'cancelled'

  // Access control: only the owning store, the buying customer, or a guest
  // with the secret tracking token may view this order.
  const user = await getCurrentUser()
  let allowed = false
  if (user && store.ownerId === user.id) {
    allowed = true
  } else if (order.customerId) {
    const customer = await getCurrentCustomer(store.id)
    if (customer && customer.id === order.customerId) allowed = true
  } else {
    if (token && order.trackingToken && token === order.trackingToken) {
      allowed = true
    }
  }
  if (!allowed) notFound()

  // Lazy expiry: cancel an unpaid Safepay order when its 15 minute window
  // passed, even if the cron has not run yet. Then reload to show the new state.
  if (
    order.paymentMethod === 'SAFEPAY' &&
    (order.paymentStatus === 'PENDING' || order.paymentStatus === 'FAILED') &&
    order.status !== 'CANCELLED'
  ) {
    const expiry = await expireOrderIfDue(store.id, order.id)
    if (expiry.cancelled) {
      order = await getOrder(store.id, params.id)
      if (!order) notFound()
    }
  }

  const isSafepay = order.paymentMethod === 'SAFEPAY'
  const isPaid = order.paymentStatus === 'PAID'
  const deadline = paymentDeadline(order)
  const inWindow = Date.now() < deadline.getTime()

  // Countdown, "confirming payment" and "Pay now" show ONLY while an unpaid
  // Safepay order is still inside its 15 minute window. PAID, COD and
  // cancelled orders never get them.
  const paymentOpen =
    isSafepay &&
    (order.paymentStatus === 'PENDING' || order.paymentStatus === 'FAILED') &&
    order.status !== 'CANCELLED' &&
    inWindow

  // PENDING with a tracker and no "cancelled" return flag: the customer may
  // have paid, and the webhook has not arrived yet. Do not offer payment again.
  const awaitingConfirmation =
    paymentOpen &&
    order.paymentStatus === 'PENDING' &&
    Boolean(order.safepayTracker) &&
    !paymentCancelled

  const canPayNow = paymentOpen && !awaitingConfirmation

  // Customer may cancel a PENDING COD order within 30 minutes of placing it.
  // Paid orders and Safepay orders are not cancelled from the storefront.
  const CANCEL_WINDOW_MS = 30 * 60 * 1000
  const orderAgeMs = Date.now() - new Date(order.createdAt).getTime()
  const canCancel =
    order.status === 'PENDING' &&
    order.paymentMethod === 'COD' &&
    order.paymentStatus !== 'PAID' &&
    orderAgeMs >= 0 &&
    orderAgeMs <= CANCEL_WINDOW_MS
  const cancelMinutesLeft = canCancel
    ? Math.max(1, Math.ceil((CANCEL_WINDOW_MS - orderAgeMs) / 60000))
    : 0

  const base = `/store/${store.slug}`

  return (
    <main className="storefront" style={storeThemeStyle(store)}>
      <div className="storefront-shell">
        <StorefrontNav store={store} />

        <div className="sfo-card">
          <h1 className="sfo-title">Order #{order.orderNumber}</h1>
          <p className="sfo-sub">
            Placed on {formatDate(order.createdAt)}
          </p>

          <span className="sfo-pill">{orderStatusLabel(order.status)}</span>

          <div className="sfo-pay-row">
            <span className="sfo-pay-method">{paymentMethodLabel(order.paymentMethod)}</span>
            <span className={`sfo-pay-pill is-${order.paymentStatus.toLowerCase()}`}>
              {paymentStatusLabel(order.paymentStatus)}
            </span>
          </div>

          {isPaid ? (
            <div className="sfo-paid">
              <p className="sfo-paid-title">Order placed — payment received</p>
              <p className="sfo-paid-text">
                Thank you! We received your payment of {formatPrice(order.total)} for
                order #{order.orderNumber}. Payment method: {paymentMethodLabel(order.paymentMethod)}.
              </p>
              {order.paidAfterExpiry ? (
                <p className="sfo-paid-note">
                  Your payment arrived after the 15 minute payment window expired and
                  the order was cancelled. The store will review the payment and contact
                  you.
                </p>
              ) : (
                <p className="sfo-paid-text">
                  Next steps: the store will confirm and prepare your order. Delivery
                  updates appear on this page.
                </p>
              )}
            </div>
          ) : null}

          {isSafepay && !isPaid && order.status !== 'CANCELLED' ? (
            <div className="sfo-pay-box">
              {awaitingConfirmation ? (
                <>
                  <p className="sfo-pay-confirm">We are confirming your payment...</p>
                  <p className="sfo-pay-hint">
                    Please do not pay again. This page updates automatically when the
                    payment is confirmed.
                  </p>
                  <PaymentPoller
                    storeSlug={store.slug}
                    orderId={order.id}
                    token={token}
                    initialStatus={order.paymentStatus}
                    initialOrderStatus={order.status}
                  />
                </>
              ) : (
                <>
                  {paymentCancelled ? (
                    <p className="sfo-pay-note">Payment was cancelled. You can try again.</p>
                  ) : order.paymentStatus === 'FAILED' ? (
                    <p className="sfo-pay-note">
                      The last payment attempt failed. You can try again.
                    </p>
                  ) : order.paymentStatus === 'CANCELLED' ? (
                    <p className="sfo-pay-note">The payment was cancelled. You can try again.</p>
                  ) : null}
                  {!inWindow ? (
                    <p className="sfo-pay-note">
                      The 15 minute payment window has expired.
                    </p>
                  ) : null}
                  {canPayNow ? (
                    <PayNowButton storeSlug={store.slug} orderId={order.id} token={token} />
                  ) : null}
                </>
              )}
              {paymentOpen ? (
                <PaymentCountdown expiresAt={deadline.toISOString()} />
              ) : null}
            </div>
          ) : null}

          {isSafepay && !isPaid && order.status === 'CANCELLED' ? (
            <div className="sfo-pay-box">
              <p className="sfo-pay-note">
                {order.paymentStatus === 'CANCELLED'
                  ? 'The 15 minute payment window expired. This order was cancelled and the items were returned to stock.'
                  : 'This order was cancelled.'}
              </p>
            </div>
          ) : null}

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

          {canCancel ? (
            <CancelOrderButton
              storeSlug={store.slug}
              orderId={order.id}
              token={token}
              minutesLeft={cancelMinutesLeft}
            />
          ) : null}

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
