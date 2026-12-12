// The status list and its labels live in one place.
export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
]

const LABELS = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PACKED: 'Packed',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
}

export function orderStatusLabel(status) {
  return LABELS[status] || 'Pending'
}

// The normal steps of an order, in order. Cancelled is not a step.
export const ORDER_STEPS = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED']

// Which statuses may follow the current one.
// Example: a Pending order can become Confirmed, or be Cancelled.
const NEXT = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PACKED', 'CANCELLED'],
  PACKED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
}

export function nextStatuses(status) {
  return NEXT[status] || []
}

// The server uses this before saving a new status.
export function canChangeStatus(from, to) {
  return nextStatuses(from).includes(to)
}
