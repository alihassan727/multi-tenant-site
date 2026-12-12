import FilterForm from '../../../../Component/FilterForm/FilterForm'
import { requireStore } from '../../../../backend/store/require-store'
import '../../../../Component-CSS/Filters.css'
import '../../../../Component-CSS/Categories.css'
import '../../../../Component-CSS/Products.css'

export const metadata = {
  title: 'Add filter',
}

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
