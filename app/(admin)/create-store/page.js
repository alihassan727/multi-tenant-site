import { redirect } from 'next/navigation'
import { getCurrentUser } from '../../../backend/auth/get-current-user'
import { prisma } from '../../../backend/prisma'
import StoreForm from '../../../admin/Auth/StoreForm'
import SiteNav from '../../../shared/SiteNav/SiteNav'
import '../../../admin/Auth/StoreForm.css'
import '../../../admin/Auth/LogoEditor.css'
import '../../../shared/StoreLogo/StoreLogo.css'
import '../../../shared/ImagePicker/ImagePicker.css'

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
  // Same target as StoreForm after a successful create.
  if (existingStore) redirect('/dashboard')

  return (
    <main>
      <SiteNav signedIn hasStore={false} />
      <StoreForm />
    </main>
  )
}
