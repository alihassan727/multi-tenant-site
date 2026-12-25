import { notFound } from 'next/navigation'
import FilterForm from './FilterForm'
import { requireStore } from '../../backend/store/require-store'
import { getFilters } from '../../backend/filter/get-filters'
import './Filters.css'
import '../Categories/Categories.css'
import '../Products/Products.css'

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
