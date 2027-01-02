'use client'

import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { createCustomerClient } from '../../backend/supabase/customer-client'

export default function CustomerLogoutButton({ storeSlug }) {
  const router = useRouter()
  const supabase = createCustomerClient()

  async function handleLogout() {
    // scope 'local': clear only the customer cookie. The admin login in the
    // same browser stays logged in.
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) {
      toast.error(error.message)
      return
    }

    toast.success('Logged out.')
    router.push(`/store/${storeSlug}`)
    router.refresh()
  }

  return (
    <button className="caccount-logout" type="button" onClick={handleLogout}>
      Log out
    </button>
  )
}
