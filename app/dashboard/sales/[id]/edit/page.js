import { notFound } from 'next/navigation'
import SaleForm from '../../../../../Component/SaleForm/SaleForm'
import { requireStore } from '../../../../../backend/store/require-store'
import { prisma } from '../../../../../backend/prisma'
import '../../../../../Component-CSS/Sales.css'
import '../../../../../Component-CSS/ImagePicker.css'
import '../../../../../Component-CSS/Products.css'
import '../../../../../Component-CSS/StoreForm.css'

export const metadata = {
  title: 'Edit sale',
}

export default async function EditSalePage({ params }) {
  const { store } = await requireStore()

  // id AND storeId together: another store's sale is not found.
  const sale = await prisma.sale.findFirst({
    where: { id: params.id, storeId: store.id },
  })
  if (!sale) notFound()

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Edit sale</h1>
        <p className="dash-sub">{sale.title}</p>
      </header>

      <SaleForm sale={sale} />
    </>
  )
}
