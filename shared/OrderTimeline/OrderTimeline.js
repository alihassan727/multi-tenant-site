import { formatDateTime } from '../../backend/order/format-date'
import { orderStatusLabel } from '../../backend/order/order-status'
import TrackingEventDelete from './TrackingEventDelete'

// The delivery timeline of ONE order, newest update at the top.
// `editable` adds a small remove button (admin side only).
export default function OrderTimeline({ events, editable = false }) {
  if (!events || events.length === 0) {
    return <p className="otl-empty">No tracking updates yet.</p>
  }

  return (
    <ol className="otl">
      {events.map((event, index) => (
        <li
          className={`otl-item${index === 0 ? ' is-active' : ''}`}
          key={event.id}
        >
          <span className="otl-dot" aria-hidden="true" />

          <div className="otl-body">
            <p className="otl-time">{formatDateTime(event.happenedAt)}</p>
            <p className="otl-title">{orderStatusLabel(event.status)}</p>
            {event.note ? <p className="otl-note">{event.note}</p> : null}

            {event.imageUrl ? (
              <img
                className="otl-image"
                src={event.imageUrl}
                alt=""
                loading="lazy"
                decoding="async"
              />
            ) : null}

            {editable ? <TrackingEventDelete id={event.id} /> : null}
          </div>
        </li>
      ))}
    </ol>
  )
}
