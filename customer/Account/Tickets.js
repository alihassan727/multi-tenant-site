import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../backend/store/get-store-by-slug'
import { getCurrentCustomer } from '../../backend/customer/get-current-customer'
import { getCustomerOrders } from '../../backend/order/get-customer-orders'
import { getCustomerTickets } from '../../backend/ticket/get-customer-tickets'
import { formatDate } from '../../backend/order/format-date'
import TicketForm from './TicketForm'
import Pagination from '../../shared/Pagination/Pagination'
import { paginate, readPage } from '../../backend/pagination'

// Support tickets of the logged-in customer, plus a form for a new ticket.
export default async function CustomerTicketsPage({ params, searchParams }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  const customer = await getCurrentCustomer(store.id)
  if (!customer) return null

  const [orders, tickets] = await Promise.all([
    getCustomerOrders(store.id, customer.id),
    getCustomerTickets(store.id, customer.id),
  ])

  const orderOptions = orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
  }))

  const paged = paginate(tickets, readPage(searchParams), 8)

  return (
    <>
      <div className="cdash-card">
        <h1 className="cdash-title">Support tickets</h1>
        <p className="cdash-text">Tell the store about a problem with an order.</p>

        <TicketForm storeSlug={store.slug} orders={orderOptions} />
      </div>

      <div className="cdash-card">
        <h2 className="cdash-subtitle">My tickets</h2>

        {tickets.length ? (
          <>
            <ul className="cdash-list">
              {paged.items.map((ticket) => (
              <li key={ticket.id} className="cdash-ticket">
                <div className="cdash-ticket-top">
                  <span className="cdash-ticket-subject">{ticket.subject}</span>
                  <span
                    className={`cdash-pill${ticket.status === 'CLOSED' ? ' is-closed' : ''}`}
                  >
                    {ticket.status === 'CLOSED' ? 'Closed' : 'Open'}
                  </span>
                </div>
                <p className="cdash-muted">
                  {formatDate(ticket.createdAt)}
                  {ticket.order ? ` · Order #${ticket.order.orderNumber}` : ''}
                </p>
                <p className="cdash-text">{ticket.message}</p>
                {ticket.adminReply ? (
                  <div className="cdash-reply">
                    <p className="cdash-reply-label">Store reply</p>
                    <p className="cdash-text">{ticket.adminReply}</p>
                  </div>
                ) : null}
              </li>
              ))}
            </ul>

            <Pagination
              page={paged.page}
              pages={paged.pages}
              total={paged.total}
              from={paged.from}
              to={paged.to}
              basePath={`/store/${store.slug}/account/tickets`}
              searchParams={searchParams}
            />
          </>
        ) : (
          <p className="cdash-text">You have not sent a ticket yet.</p>
        )}
      </div>
    </>
  )
}
