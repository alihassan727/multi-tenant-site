import { notFound } from 'next/navigation'
import FilterForm from '../../../../../Component/FilterForm/FilterForm'
import { requireStore } from '../../../../../backend/store/require-store'
import { getFilters } from '../../../../../backend/filter/get-filters'
import '../../../../../Component-CSS/Filters.css'
import '../../../../../Component-CSS/Categories.css'
import '../../../../../Component-CSS/Products.css'

export const metadata = {
  title: 'Edit filter',
}

export default async function EditFilterPage({ params }) {
  const { store } = await requireStore()

  // Only a filter of THIS store is found.
  const filters = await getFilters(store.id)
  const filter = filters.find((item) => item.id === params.id)
  if (!filter) notFound()

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Edit filter</h1>
        <p className="dash-sub">{filter.name}</p>
      </header>

      <section className="dash-card cat-card">
        <FilterForm filter={filter} />
      </section>
    </>
  )
}
