'use client'

import Link from 'next/link'

// Picks filter values for one product. Click a chip to add or remove it.
// Each filter (Size, Colour, ...) is its own row.
export default function FilterPick({ filters, value, onChange }) {
  // A filter without values cannot be picked, so it is not shown.
  const usable = filters.filter((filter) => filter.values.length)

  if (!usable.length) {
    return (
      <div className="product-field">
        <span className="product-label">
          Filters <span className="product-optional">(optional)</span>
        </span>
        <p className="product-hint">
          No filters yet. Make them on the{' '}
          <Link href="/dashboard/filters">Filters page</Link>, then pick them here.
        </p>
      </div>
    )
  }

  function toggle(valueId) {
    if (value.includes(valueId)) {
      onChange(value.filter((id) => id !== valueId))
      return
    }
    onChange([...value, valueId])
  }

  return (
    <div className="product-field">
      <span className="product-label">
        Filters <span className="product-optional">(optional)</span>
      </span>

      <div className="filter-pick">
        {usable.map((filter) => (
          <div className="filter-pick-row" key={filter.id}>
            <p className="filter-pick-name">{filter.name}</p>
            <div className="filter-pick-values">
              {filter.values.map((item) => {
                const active = value.includes(item.id)

                return (
                  <button
                    className={`filter-pick-chip ${active ? 'is-on' : ''}`}
                    type="button"
                    key={item.id}
                    onClick={() => toggle(item.id)}
                    aria-pressed={active}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <p className="product-hint">
        Customers can filter products by these values on your store page.
      </p>
    </div>
  )
}
