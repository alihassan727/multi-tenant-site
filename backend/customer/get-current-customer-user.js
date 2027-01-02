import { cache } from 'react'
import { createCustomerClient } from '../supabase/customer-server'

// Returns the logged-in storefront (customer) Supabase user, or null.
// Uses the customer cookie only, so the admin session stays separate.
// cache(): layout and page call it in the same request, so the auth call
// runs ONCE, not once per component.
export const getCurrentCustomerUser = cache(async () => {
  const supabase = createCustomerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return user
})
