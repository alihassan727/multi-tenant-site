'use server'

import { redirect } from 'next/navigation'
import { createClient } from '../supabase/server'

// Ends the Supabase session and sends the user to the login page.
// Used by the "Log out" button in the sidebar.
export async function signOut() {
  const supabase = createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
