// Price is saved in paisa (1 rupee = 100 paisa), so we never lose decimals.
// 120050 -> "1,200.50"
export function formatPrice(paisa) {
  const value = Number(paisa || 0) / 100

  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}
