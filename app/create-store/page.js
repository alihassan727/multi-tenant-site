import { redirect } from 'next/navigation'
import { getCurrentUser } from '../../backend/auth/get-current-user'
import { prisma } from '../../backend/prisma'
import StoreForm from '../../Component/StoreForm/StoreForm'
import SiteNav from '../../Component/SiteNav/SiteNav'
import '../../Component-CSS/StoreForm.css'
import '../../Component-CSS/LogoEditor.css'
import '../../Component-CSS/StoreLogo.css'

export const metadata = {
  title: 'Create store',
}

export default async function CreateStorePage() {
  // Only a logged-in user can open this page.
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  // One store per user: if it exists, show it instead.
  const existingStore = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (existingStore) redirect(`/store/${existingStore.slug}`)

  return (
    <main>
      <SiteNav signedIn />
      <StoreForm />
    </main>
  )
}
