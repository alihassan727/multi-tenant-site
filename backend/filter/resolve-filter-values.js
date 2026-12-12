import { prisma } from '../prisma'

// Checks that every chosen filter value belongs to this store.
// Returns { ids } or { error }.
export async function resolveFilterValueIds(storeId, input) {
  const list = Array.isArray(input) ? input : []
  const unique = [
    ...new Set(list.map((item) => String(item || '').trim()).filter(Boolean)),
  ]

  if (unique.length === 0) return { ids: [] }

  const values = await prisma.filterValue.findMany({
    where: { id: { in: unique }, filter: { storeId } },
    select: { id: true },
  })

  // A value of another store, or a deleted one, is not accepted.
  if (values.length !== unique.length) {
    return { error: 'One filter value was not found. Reload the page and try again.' }
  }

  return { ids: values.map((value) => value.id) }
}
