import FilterForm from './FilterForm'
import { requireStore } from '../../backend/store/require-store'
import './Filters.css'
import '../Categories/Categories.css'
import '../Products/Products.css'

export default async function NewFilterPage() {
  await requireStore()

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Add filter</h1>
        <p className="dash-sub">Name it, then add its values.</p>
      </header>

      <section className="dash-card cat-card">
        <FilterForm />
      </section>
    </>
  )
}
