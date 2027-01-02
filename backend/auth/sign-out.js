'use server'

import { redirect } from 'next/navigation'
import { createClient } from '../supabase/server'

// Ends the admin Supabase session and sends the user to the login page.
// Used by the "Log out" button in the sidebar.
// scope 'local': only this admin cookie is cleared, so a customer login in
// the same browser stays logged in.
export async function signOut() {
  const supabase = createClient()
  await supabase.auth.signOut({ scope: 'local' })
  redirect('/login')
}
