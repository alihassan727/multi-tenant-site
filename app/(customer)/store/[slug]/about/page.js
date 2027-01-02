import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../../../../backend/store/get-store-by-slug'
import StoreAbout from '../../../../../customer/StoreInfo/StoreAbout'

export default async function StoreAboutPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()
  return <StoreAbout store={store} />
}
