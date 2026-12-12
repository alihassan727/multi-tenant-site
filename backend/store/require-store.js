import { redirect } from 'next/navigation'
import { getCurrentUser } from '../auth/get-current-user'
import { prisma } from '../prisma'

// Guard for every admin page. It does the login check and the store lookup
// in ONE place, so no page repeats it.
// Returns { user, store }. Sends the user away when either is missing.
export async function requireStore() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })

  // No store yet: the panel has nothing to show.
  if (!store) redirect('/create-store')

  return { user, store }
}
