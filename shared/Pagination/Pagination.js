import Link from 'next/link'
import { pageHref } from '../../backend/pagination'
import './Pagination.css'

// Page links for a long list. Works on the admin panel and the storefront.
// Keeps filters and other URL params; page numbers come from the caller.
export default function Pagination({
  page,
  pages,
  total,
  from,
  to,
  basePath,
  searchParams,
  hash = '',
  pageKey = 'page',
}) {
  if (!pages || pages <= 1) return null

  const start = Math.max(1, Math.min(page - 2, pages - 4))
  const end = Math.min(pages, start + 4)
  const numbers = []
  for (let number = Math.max(1, start); number <= end; number++) numbers.push(number)

  function href(number) {
    return pageHref(basePath, searchParams, number, hash, pageKey)
  }

  return (
    <nav className="pager" aria-label="Pages">
      <p className="pager-info">
        Showing {from}–{to} of {total}
      </p>
      <div className="pager-links">
        {page > 1 ? (
          <Link className="pager-link" href={href(page - 1)}>
            ← Prev
          </Link>
        ) : (
          <span className="pager-link is-off">← Prev</span>
        )}

        {numbers.map((number) => (
          <Link
            key={number}
            className={`pager-link ${number === page ? 'is-current' : ''}`}
            href={href(number)}
            aria-current={number === page ? 'page' : undefined}
          >
            {number}
          </Link>
        ))}

        {page < pages ? (
          <Link className="pager-link" href={href(page + 1)}>
            Next →
          </Link>
        ) : (
          <span className="pager-link is-off">Next →</span>
        )}
      </div>
    </nav>
  )
}
