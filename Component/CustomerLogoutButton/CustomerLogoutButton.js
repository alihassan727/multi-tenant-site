'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '../../backend/supabase/client'

export default function CustomerLogoutButton({ storeSlug }) {
  const router = useRouter()
  const supabase = createClient()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push(`/store/${storeSlug}`)
    router.refresh()
  }

  return (
    <button className="caccount-logout" type="button" onClick={handleLogout}>
      Log out
    </button>
  )
}