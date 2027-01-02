import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../../../../backend/store/get-store-by-slug'
import StoreContact from '../../../../../customer/StoreInfo/StoreContact'

export default async function StoreContactPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()
  return <StoreContact store={store} />
}
