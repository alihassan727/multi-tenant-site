// Human labels for the payment fields on orders.

const METHOD_LABELS = {
  COD: 'Cash on delivery',
  SAFEPAY: 'Safepay (online)',
}

const STATUS_LABELS = {
  PENDING: 'Pending',
  PAID: 'Paid',
  FAILED: 'Failed',
  CANCELLED: 'Cancelled',
}

export function paymentMethodLabel(method) {
  return METHOD_LABELS[method] || 'Cash on delivery'
}

export function paymentStatusLabel(status) {
  return STATUS_LABELS[status] || 'Pending'
}
