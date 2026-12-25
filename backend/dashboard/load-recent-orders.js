'use server'

import { requireStore } from '../store/require-store'
import { getRecentOrders } from './get-overview'

// Scroll loader: the recent orders card calls this when it enters the view.
export async function loadRecentOrders() {
  const { store } = await requireStore()
  return getRecentOrders(store.id)
}
