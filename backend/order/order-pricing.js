import { isSaleLive } from '../sale/sale-price'

// Highest live sale percent of one product. 0 when no sale is live.
// Shared by order creation and the checkout price preview, so both agree.
export function activeDiscount(product) {
  const sales = Array.isArray(product && product.sales) ? product.sales : []
  let max = 0
  for (const sale of sales) {
    if (!isSaleLive(sale)) continue
    if (sale.discountPercent > max) max = sale.discountPercent
  }
  return max
}
