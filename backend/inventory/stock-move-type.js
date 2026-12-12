// The kinds of stock change and their labels live in one place.
export const STOCK_MOVE_TYPES = ['MANUAL', 'SALE', 'CANCEL']

const LABELS = {
  MANUAL: 'Manual change',
  SALE: 'Order sale',
  CANCEL: 'Order cancelled',
}

export function stockMoveLabel(type) {
  return LABELS[type] || 'Manual change'
}
