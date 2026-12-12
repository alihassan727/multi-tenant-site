// Checks and cleans one filter form input.
// Returns { error } or { data }.
const MAX_VALUES = 20

export function readFilterInput(input) {
  const name = String((input && input.name) || '').trim()
  const rawValues = Array.isArray(input && input.values) ? input.values : []

  if (name.length < 2) return { error: 'Filter name is too short.' }
  if (name.length > 30) {
    return { error: 'Filter name must be 30 characters or fewer.' }
  }

  const values = []
  const seen = new Set()

  for (const item of rawValues) {
    const value = String(item || '').trim()
    if (!value) continue
    if (value.length > 40) {
      return { error: 'A filter value must be 40 characters or fewer.' }
    }

    const lower = value.toLowerCase()
    if (seen.has(lower)) continue
    seen.add(lower)
    values.push(value)
  }

  if (values.length > MAX_VALUES) {
    return { error: `One filter can have up to ${MAX_VALUES} values.` }
  }

  return { data: { name, values } }
}
