// A product is "low" at or below this many pieces.
// Change this number in one place only.
export const LOW_STOCK_LIMIT = 5

// 'out' = zero pieces, 'low' = at or below the limit, otherwise 'ok'.
export function stockLevel(stock) {
  if (stock <= 0) return 'out'
  if (stock <= LOW_STOCK_LIMIT) return 'low'
  return 'ok'
}
