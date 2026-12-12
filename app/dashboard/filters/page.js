import Link from 'next/link'
import FilterDeleteButton from '../../../Component/FilterDeleteButton/FilterDeleteButton'
import { requireStore } from '../../../backend/store/require-store'
import { getFilters } from '../../../backend/filter/get-filters'
import '../../../Component-CSS/Filters.css'
import '../../../Component-CSS/Categories.css'

export const metadata = {
  title: 'Filters',
}

export default async function FiltersPage() {
  const { store } = await requireStore()

  // Only this store's filters: the helper filters by storeId.
  const filters = await getFilters(store.id)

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
          {filters.length === 1 ? '1 filter' : `${filters.length} filters`}
        </p>
        <Link className="dash-button dash-button-primary" href="/dashboard/filters/new">
          Add filter
        </Link>
      </div>

      {filters.length ? (
        <ul className="filters-list">
          {filters.map((filter) => (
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
