import { notFound } from 'next/navigation'
import AdForm from './AdForm'
import { requireStore } from '../../backend/store/require-store'
import { prisma } from '../../backend/prisma'
import './Ads.css'
import '../../shared/ImagePicker/ImagePicker.css'
import '../Products/Products.css'
import '../Auth/StoreForm.css'

export default async function EditAdPage({ params }) {
  const { store } = await requireStore()

  // id AND storeId together: another store's ad is not found.
  const ad = await prisma.advertisement.findFirst({
    where: { id: params.id, storeId: store.id },
  })
  if (!ad) notFound()

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Edit advertisement</h1>
        <p className="dash-sub">{ad.title}</p>
      </header>

      <AdForm ad={ad} />
    </>
  )
}
