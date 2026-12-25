// Helpers for a sale: the cut price and the live window.

// The money the customer pays after the sale percent is taken off.
// Price is in paisa, so we round to a whole paisa.
export function salePrice(price, percent) {
  const safePercent = Math.max(0, Math.min(95, Number(percent) || 0))
  const value = Number(price) || 0
  return Math.round(value - (value * safePercent) / 100)
}

// True when the sale is active AND today sits inside its date window.
// A null start or end means "no limit on that side".
export function isSaleLive(sale, now = new Date()) {
  if (!sale || !sale.isActive) return false
  if (sale.startsAt && new Date(sale.startsAt) > now) return false
  if (sale.endsAt && new Date(sale.endsAt) < now) return false
  return true
}

// "15 Dec - 29 Dec", or one open side.
export function formatSaleRange(sale) {
  const format = (value) =>
    new Date(value).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
    })

  if (sale.startsAt && sale.endsAt) {
    return `${format(sale.startsAt)} - ${format(sale.endsAt)}`
  }
  if (sale.startsAt) return `From ${format(sale.startsAt)}`
  if (sale.endsAt) return `Until ${format(sale.endsAt)}`
  return 'Always on'
}
