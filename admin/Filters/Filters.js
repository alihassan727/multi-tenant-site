import Link from 'next/link'
import FilterDeleteButton from './FilterDeleteButton'
import CardError from '../Shimmer/CardError'
import { requireStore } from '../../backend/store/require-store'
import { getFilters } from '../../backend/filter/get-filters'
import { settleOne } from '../../backend/settle'
import Pagination from '../../shared/Pagination/Pagination'
import { paginate, readPage } from '../../backend/pagination'
import './Filters.css'
import '../Categories/Categories.css'

export default async function FiltersPage({ searchParams }) {
  const { store } = await requireStore()

  // Only this store's filters: the helper filters by storeId.
  const result = await settleOne(getFilters(store.id))
  const filters = result.ok ? result.data : []
  const paged = paginate(filters, readPage(searchParams), 10)

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Filters</h1>
        <p className="dash-sub">
          Make your own filters, like Size, Colour or Brand. Customers use them
          on your store page.
        </p>
      </header>

      <div className="filters-head">
        <p className="filters-count">
          {!result.ok
            ? ''
            : filters.length === 1
              ? '1 filter'
              : `${filters.length} filters`}
        </p>
        <Link className="dash-button dash-button-primary" href="/dashboard/filters/new">
          Add filter
        </Link>
      </div>

      {!result.ok ? (
        <div className="filters-empty">
          <CardError title="Could not load filters." />
        </div>
      ) : filters.length ? (
        <>
        <ul className="filters-list">
          {paged.items.map((filter) => (
            <li className="filters-card" key={filter.id}>
              <div className="filters-body">
                <p className="filters-name">{filter.name}</p>

                {filter.values.length ? (
                  <div className="filters-values">
                    {filter.values.map((value) => (
                      <span className="filters-value" key={value.id}>
                        {value.label}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="filters-empty-text">No values yet.</p>
                )}
              </div>

              <div className="filters-actions">
                <Link
                  className="filters-link"
                  href={`/dashboard/filters/${filter.id}/edit`}
                >
                  Edit
                </Link>
                <FilterDeleteButton id={filter.id} />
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
          basePath="/dashboard/filters"
          searchParams={searchParams}
        />
        </>
      ) : (
        <div className="filters-empty">
          <p className="filters-empty-title">No filters yet</p>
          <p className="filters-empty-text">
            Add one, for example Size with S, M and L.
          </p>
        </div>
      )}
    </>
  )
}
