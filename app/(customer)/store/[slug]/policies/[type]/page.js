import { notFound } from 'next/navigation'
import { getStoreBySlug } from '../../../../../../backend/store/get-store-by-slug'
import StorePolicy from '../../../../../../customer/StoreInfo/StorePolicy'

export default async function StorePolicyPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()
  return <StorePolicy store={store} type={params.type} />
}
