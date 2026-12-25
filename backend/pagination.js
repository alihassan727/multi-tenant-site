// Helpers for paged lists. Each list already loads one store's rows in a
// single query, so pages are cut in memory: no extra count query.
export const PAGE_SIZE = 10

// Reads ?page= from the URL. Bad or missing values fall back to page 1.
export function readPage(searchParams, key = 'page') {
  const raw = searchParams && searchParams[key]
  const value = Array.isArray(raw) ? raw[0] : raw
  const page = Number.parseInt(value, 10)
  return Number.isFinite(page) && page > 0 ? page : 1
}

// Returns one page of items plus the numbers the pager needs.
export function paginate(items, page, perPage = PAGE_SIZE) {
  const list = Array.isArray(items) ? items : []
  const pages = Math.max(1, Math.ceil(list.length / perPage))
  const current = Math.min(Math.max(1, page || 1), pages)
  const start = (current - 1) * perPage

  return {
    items: list.slice(start, start + perPage),
    page: current,
    pages,
    total: list.length,
    from: list.length ? start + 1 : 0,
    to: Math.min(start + perPage, list.length),
  }
}

// Builds a link for one page and keeps the other URL params (filters etc.).
export function pageHref(basePath, searchParams, page, hash = '', key = 'page') {
  const params = new URLSearchParams()

  Object.entries(searchParams || {}).forEach(([name, value]) => {
    if (name === key || value == null) return
    if (Array.isArray(value)) {
      value.forEach((item) => params.append(name, String(item)))
    } else {
      params.set(name, String(value))
    }
  })

  if (page > 1) params.set(key, String(page))

  const query = params.toString()
  return `${basePath}${query ? `?${query}` : ''}${hash}`
}
