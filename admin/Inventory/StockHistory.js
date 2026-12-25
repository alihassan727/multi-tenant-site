import Link from 'next/link'
import { stockMoveLabel } from '../../backend/inventory/stock-move-type'

// Short timeline of stock changes. Shown on Inventory and on a product.
function formatDate(date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export default function StockHistory({ moves, showProduct = true, emptyText }) {
  if (!moves.length) {
    return (
      <p className="inv-quiet">
        {emptyText || 'No stock changes yet. Change a stock number to start.'}
      </p>
    )
  }

  return (
    <ul className="inv-history">
      {moves.map((move) => (
        <li className="inv-move" key={move.id}>
          <span
            className={`inv-change ${move.change > 0 ? 'is-up' : 'is-down'}`}
          >
            {move.change > 0 ? `+${move.change}` : move.change}
          </span>

          <div className="inv-move-body">
            {showProduct ? (
              <Link
                className="inv-move-title"
                href={`/dashboard/products/${move.productId}`}
              >
                {move.product ? move.product.name : 'Deleted product'}
              </Link>
            ) : (
              <p className="inv-move-title">{stockMoveLabel(move.type)}</p>
            )}
            <p className="inv-move-meta">
              {showProduct ? `${stockMoveLabel(move.type)} · ` : ''}
              {formatDate(move.createdAt)} · now {move.stockAfter}
            </p>
            {move.note ? <p className="inv-move-note">{move.note}</p> : null}
          </div>
        </li>
      ))}
    </ul>
  )
}
