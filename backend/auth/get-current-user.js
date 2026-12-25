import { cache } from 'react'
import { createClient } from '../supabase/server'

// Returns the logged-in Supabase user, or null when nobody is logged in.
// Always call this on the server before an admin action.
// cache(): layout and page call it in the same request, so the auth call
// runs ONCE, not once per component.
export const getCurrentUser = cache(async () => {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return user
})
