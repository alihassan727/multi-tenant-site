'use client'

import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { createClient } from '../../backend/supabase/client'

export default function CustomerLogoutButton({ storeSlug }) {
  const router = useRouter()
  const supabase = createClient()

  async function handleLogout() {
    const { error } = await supabase.auth.signOut()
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
