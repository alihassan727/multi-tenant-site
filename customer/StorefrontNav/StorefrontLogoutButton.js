'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { createCustomerClient } from '../../backend/supabase/customer-client'

// "Log out" button in the storefront top bar. Clears only the customer
// cookie, so a main-site admin login stays logged in.
export default function StorefrontLogoutButton({ storeSlug }) {
  const router = useRouter()
  const supabase = createCustomerClient()
  const [loading, setLoading] = useState(false)

  async function handleLogout() {
    if (loading) return
    setLoading(true)

    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) {
      setLoading(false)
      toast.error(error.message)
      return
    }

    toast.success('Logged out.')
    router.push(`/store/${storeSlug}`)
    router.refresh()
  }

  return (
    <button
      className="sf-nav-logout"
      type="button"
      onClick={handleLogout}
      disabled={loading}
    >
      {loading ? 'Logging out...' : 'Log out'}
    </button>
  )
}
