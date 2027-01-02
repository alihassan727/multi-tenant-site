'use client'

import { useState } from 'react'
import Link from 'next/link'
import './FilterMenu.css'

// One "Filters" button that opens a panel with every filter group.
// The filters are links, so the chosen values live in the URL: ?f=<valueId>.
export default function FilterMenu({
  filters,
  selectedIds,
  categoryId,
  basePath,
  hash,
}) {
  const [open, setOpen] = useState(false)

  // Build the URL for one set of chosen filter values.
  function hrefFor(values) {
    const search = new URLSearchParams()
    if (categoryId) search.set('category', categoryId)
    values.forEach((id) => search.append('f', id))
    const query = search.toString()
    return `${basePath}${query ? `?${query}` : ''}${hash}`
  }

  function valueHref(valueId) {
    const next = selectedIds.includes(valueId)
      ? selectedIds.filter((id) => id !== valueId)
      : [...selectedIds, valueId]
    return hrefFor(next)
  }

  if (!filters.length) return null

  return (
    <div className="sf-fmenu">
      <button
        type="button"
        className={`sf-fmenu-toggle ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="sf-fmenu-panel"
      >
        <svg
          className="sf-fmenu-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 5h18l-7 8v6l-4 2v-8z" />
        </svg>
        <span>Filters</span>
        {selectedIds.length > 0 ? (
          <span className="sf-fmenu-count">{selectedIds.length}</span>
        ) : null}
        <span className="sf-fmenu-caret" aria-hidden="true">
          {open ? '▲' : '▼'}
        </span>
      </button>

      {open ? (
        <div className="sf-fmenu-panel" id="sf-fmenu-panel">
          <div className="sf-fmenu-head">
            <span className="sf-fmenu-title">All filters</span>
            {selectedIds.length > 0 ? (
              <Link className="sf-fmenu-reset" href={hrefFor([])}>
                Reset filters
              </Link>
            ) : null}
          </div>

          <div className="sf-fmenu-groups">
            {filters.map((filter) => (
              <div className="sf-fmenu-group" key={filter.id}>
                <span className="sf-fmenu-name">{filter.name}</span>
                <div className="sf-fmenu-values">
                  {filter.values.map((value) => {
                    const active = selectedIds.includes(value.id)
                    return (
                      <Link
                        className={`sf-fmenu-chip ${active ? 'is-on' : ''}`}
                        key={value.id}
                        href={valueHref(value.id)}
                        aria-pressed={active}
                        scroll={false}
                      >
                        {value.label}
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
