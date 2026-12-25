import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getStoreBySlug } from '../../backend/store/get-store-by-slug'
import { getCurrentCustomer } from '../../backend/customer/get-current-customer'
import { getCustomerOrders } from '../../backend/order/get-customer-orders'
import { formatPrice } from '../../backend/product/format-price'
import { formatDate } from '../../backend/order/format-date'
import { orderStatusLabel } from '../../backend/order/order-status'
import Pagination from '../../shared/Pagination/Pagination'
import { paginate, readPage } from '../../backend/pagination'

// All orders of the logged-in customer.
export default async function CustomerOrdersPage({ params, searchParams }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  const customer = await getCurrentCustomer(store.id)
  if (!customer) return null

  const orders = await getCustomerOrders(store.id, customer.id)
  const paged = paginate(orders, readPage(searchParams), 8)

  return (
    <div className="cdash-card">
      <h1 className="cdash-title">My orders</h1>
      <p className="cdash-text">All orders you placed at {store.name}.</p>

      {orders.length ? (
        <>
          <ul className="cdash-list">
            {paged.items.map((order) => (
            <li key={order.id} className="cdash-order is-stacked">
              <div className="cdash-order-top">
                <Link
                  className="cdash-link cdash-order-number"
                  href={`/store/${store.slug}/order/${order.id}`}
                >
                  #{order.orderNumber}
                </Link>
                <span className="cdash-pill">{orderStatusLabel(order.status)}</span>
              </div>
              <div className="cdash-order-bottom">
                <span className="cdash-muted">{formatDate(order.createdAt)}</span>
                <span className="cdash-muted">
                  {order.items.map((item) => item.name).join(', ')}
                </span>
                <span className="cdash-order-total">{formatPrice(order.total)}</span>
              </div>
            </li>
            ))}
          </ul>

          <Pagination
            page={paged.page}
            pages={paged.pages}
            total={paged.total}
            from={paged.from}
            to={paged.to}
            basePath={`/store/${store.slug}/account/orders`}
            searchParams={searchParams}
          />
        </>
      ) : (
        <p className="cdash-text">
          No orders yet.{' '}
          <Link className="cdash-link" href={`/store/${store.slug}`}>
            Go to the store
          </Link>
          .
        </p>
      )}
    </div>
  )
}
