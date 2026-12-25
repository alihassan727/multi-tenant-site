import { redirect } from 'next/navigation'
import { getCurrentUser } from './get-current-user'
import { prisma } from '../prisma'

// One account works for both roles (store owner and customer).
// A logged-in user does not need the login, signup or verify pages.
// Sends them to the dashboard when they own a store, else to the home page.
export async function redirectIfLoggedIn() {
  const user = await getCurrentUser()
  if (!user) return

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })

  redirect(store ? '/dashboard' : '/')
}
