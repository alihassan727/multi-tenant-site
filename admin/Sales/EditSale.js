import { notFound } from 'next/navigation'
import SaleForm from './SaleForm'
import { requireStore } from '../../backend/store/require-store'
import { getProducts } from '../../backend/product/get-products'
import { prisma } from '../../backend/prisma'
import './Sales.css'
import '../../shared/ImagePicker/ImagePicker.css'
import '../Products/Products.css'
import '../Auth/StoreForm.css'

export default async function EditSalePage({ params }) {
  const { store } = await requireStore()

  // Both need only store.id, so they run together.
  const [sale, products] = await Promise.all([
    // id AND storeId together: another store's sale is not found.
    prisma.sale.findFirst({
      where: { id: params.id, storeId: store.id },
      include: { products: { select: { id: true } } },
    }),
    // The owner picks the products of this sale from this store only.
    getProducts(store.id),
  ])
  if (!sale) notFound()

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Edit sale</h1>
        <p className="dash-sub">{sale.title}</p>
      </header>

      <SaleForm sale={sale} products={products} />
    </>
  )
}
