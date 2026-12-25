// Flat shimmer blocks for the admin panel. Each skeleton uses the same box
// and padding as the real card, so the layout does not jump on load.

function Bar({ width = '100%', height = 12, style }) {
  return (
    <span
      className="shimmer"
      style={{ width, height, ...style }}
      aria-hidden="true"
    />
  )
}

export function DashHeaderSkeleton() {
  return (
    <header className="dash-header" aria-hidden="true">
      <Bar width={170} height={24} style={{ marginBottom: 9 }} />
      <Bar width={290} height={14} />
    </header>
  )
}

export function StatCardSkeleton() {
  return (
    <div className="ov-stat" aria-hidden="true">
      <Bar width="55%" height={13} />
      <Bar width="75%" height={26} style={{ marginTop: 8 }} />
      <Bar width="45%" height={15} style={{ marginTop: 4 }} />
    </div>
  )
}

export function StatsSkeleton() {
  return (
    <div className="ov-stats" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((key) => (
        <StatCardSkeleton key={key} />
      ))}
    </div>
  )
}

export function OrdersCardSkeleton() {
  return (
    <section className="ov-card" aria-hidden="true">
      <div className="ov-card-head">
        <Bar width={120} height={16} />
        <Bar width={66} height={13} />
      </div>
      <ul className="ov-orders">
        {[0, 1, 2, 3, 4].map((key) => (
          <li className="ov-order" key={key}>
            <div className="skeleton-line-group">
              <Bar width={44} height={15} />
              <Bar width={110} height={15} />
              <Bar width={84} height={13} />
            </div>
            <div className="skeleton-line-group">
              <Bar width={58} height={14} />
              <Bar width={64} height={22} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function ListSkeleton({ rows = 4, action = true }) {
  return (
    <section className="dash-card" aria-hidden="true">
      <div className="skeleton-toolbar">
        <Bar width={110} height={14} />
        {action ? <Bar width={124} height={38} /> : null}
      </div>
      <div className="skeleton-rows">
        {Array.from({ length: rows }).map((_, index) => (
          <div className="skeleton-row" key={index}>
            <Bar width={64} height={64} />
            <div className="skeleton-row-body">
              <Bar width="38%" height={14} />
              <Bar width="62%" height={12} />
            </div>
            <Bar width={72} height={24} />
          </div>
        ))}
      </div>
    </section>
  )
}

export function TableSkeleton({ rows = 5, chips = 4, action = true }) {
  return (
    <section className="dash-card" aria-hidden="true">
      <div className="skeleton-toolbar">
        <Bar width={100} height={14} />
        {action ? <Bar width={124} height={38} /> : null}
      </div>
      {chips ? (
        <div className="skeleton-chips">
          {Array.from({ length: chips }).map((_, index) => (
            <Bar key={index} width={66} height={28} />
          ))}
        </div>
      ) : null}
      <div className="skeleton-rows">
        {Array.from({ length: rows }).map((_, index) => (
          <div className="skeleton-row" key={index}>
            <Bar width={40} height={40} />
            <div className="skeleton-row-body">
              <Bar width="34%" height={14} />
              <Bar width="50%" height={12} />
            </div>
            <Bar width={70} height={13} />
            <Bar width={58} height={22} />
            <Bar width={54} height={13} />
          </div>
        ))}
      </div>
    </section>
  )
}

export function FormSkeleton({ fields = 4 }) {
  return (
    <section className="dash-card" aria-hidden="true">
      {Array.from({ length: fields }).map((_, index) => (
        <div className="skeleton-field" key={index}>
          <Bar width={96} height={13} />
          <Bar width="100%" height={44} />
        </div>
      ))}
      <Bar width={132} height={40} />
    </section>
  )
}

export function InventoryAlertsSkeleton() {
  return (
    <section className="dash-card inv-alert-card" aria-hidden="true">
      <div className="skeleton-toolbar">
        <Bar width={90} height={13} />
        <Bar width={30} height={22} />
      </div>
      <div className="skeleton-rows">
        {[0, 1, 2].map((key) => (
          <div className="skeleton-row is-boxed" key={key}>
            <div className="skeleton-row-body">
              <Bar width={140} height={14} />
              <Bar width={90} height={12} />
            </div>
            <Bar width={74} height={24} />
          </div>
        ))}
      </div>
    </section>
  )
}

export function InventoryTableSkeleton() {
  return <TableSkeleton rows={5} chips={0} action={false} />
}

export function StockHistorySkeleton() {
  return (
    <section className="dash-card inv-history-card" aria-hidden="true">
      <Bar width={110} height={13} />
      <Bar width={170} height={13} style={{ marginTop: 8, marginBottom: 14 }} />
      <div className="skeleton-rows">
        {[0, 1, 2, 3, 4].map((key) => (
          <div className="skeleton-row" key={key}>
            <Bar width={46} height={24} />
            <div className="skeleton-row-body">
              <Bar width={150} height={14} />
              <Bar width={210} height={12} />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
