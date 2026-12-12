import { createClient } from '../supabase/server'

// Returns the logged-in Supabase user, or null when nobody is logged in.
// Always call this on the server before an admin action.
export async function getCurrentUser() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return user
}
