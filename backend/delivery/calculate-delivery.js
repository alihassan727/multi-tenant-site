// Delivery charge calculation. Pure function: no DB, no env, easy to test.
// Money is in paisa (whole numbers), like every other price in the app.
//
// Rules:
// 1. Each product line gets ONE charge for the chosen payment method:
//    - FREE -> 0
//    - CUSTOM -> deliveryCharge when deliveryAppliesTo is BOTH or matches
//      the method (COD or ONLINE), else 0. Works even if store delivery is off.
//    - STORE_DEFAULT -> defaultDeliveryCharge when delivery is enabled and
//      defaultAppliesTo is BOTH or matches the method; 0 when the subtotal
//      reaches freeDeliveryThreshold (threshold affects store-default lines only).
// 2. Charges combine with combineMode:
//    - HIGHEST -> the biggest line charge
//    - SUM -> all line charges added
//    In both modes a line is counted ONCE per product per order, never
//    multiplied by quantity.
// 3. A product that appears in two cart lines (for example two variants)
//    still pays one delivery charge.
//
// lines shape: [{ product: { id, deliveryChargeMode, deliveryCharge, deliveryAppliesTo } }]

const MAX_SAFE_CHARGE = 10000000 // 100,000.00 rupees in paisa

function toCharge(value) {
  const number = Number(value)
  if (!Number.isFinite(number) || number <= 0) return 0
  return Math.min(Math.floor(number), MAX_SAFE_CHARGE)
}

export function paymentBucket(paymentMethod) {
  return paymentMethod === 'SAFEPAY' ? 'ONLINE' : 'COD'
}

function appliesToMethod(appliesTo, bucket) {
  return appliesTo === 'BOTH' || appliesTo === bucket
}

export function calculateDeliveryCharge({
  deliverySettings,
  lines,
  subtotal,
  paymentMethod,
}) {
  const settings = deliverySettings || {}
  const enabled = settings.deliveryEnabled === true
  const defaultCharge = toCharge(settings.defaultDeliveryCharge)
  const threshold =
    settings.freeDeliveryThreshold === null ||
    settings.freeDeliveryThreshold === undefined
      ? null
      : toCharge(settings.freeDeliveryThreshold)
  const defaultAppliesTo = ['COD', 'ONLINE', 'BOTH'].includes(
    settings.defaultAppliesTo
  )
    ? settings.defaultAppliesTo
    : 'BOTH'
  const combineMode = settings.combineMode === 'SUM' ? 'SUM' : 'HIGHEST'

  const bucket = paymentBucket(paymentMethod)
  const safeSubtotal = Math.max(0, Math.floor(Number(subtotal) || 0))
  const thresholdReached = threshold !== null && safeSubtotal >= threshold

  // One charge per product id (or per line when the product has no id).
  const chargeByProduct = new Map()

  ;(Array.isArray(lines) ? lines : []).forEach((line, index) => {
    const product = (line && line.product) || line || {}
    const key = product.id ? String(product.id) : `line-${index}`
    if (chargeByProduct.has(key)) return

    const mode = product.deliveryChargeMode || 'STORE_DEFAULT'
    let charge = 0

    if (mode === 'FREE') {
      charge = 0
    } else if (mode === 'CUSTOM') {
      charge = appliesToMethod(product.deliveryAppliesTo || 'BOTH', bucket)
        ? toCharge(product.deliveryCharge)
        : 0
    } else if (
      enabled &&
      appliesToMethod(defaultAppliesTo, bucket) &&
      !thresholdReached
    ) {
      charge = defaultCharge
    }

    chargeByProduct.set(key, charge)
  })

  const charges = [...chargeByProduct.values()]
  if (charges.length === 0) return 0

  if (combineMode === 'SUM') {
    return charges.reduce((sum, charge) => sum + charge, 0)
  }
  return Math.max(...charges)
}

// Paisa still needed to reach free store-default delivery.
// Returns 0 when no threshold applies to this payment method or it is reached.
export function freeDeliveryGap({
  deliverySettings,
  subtotal,
  paymentMethod,
}) {
  const settings = deliverySettings || {}
  if (settings.deliveryEnabled !== true) return 0
  if (
    settings.freeDeliveryThreshold === null ||
    settings.freeDeliveryThreshold === undefined
  ) {
    return 0
  }
  const threshold = toCharge(settings.freeDeliveryThreshold)
  if (threshold <= 0) return 0
  const defaultAppliesTo = ['COD', 'ONLINE', 'BOTH'].includes(
    settings.defaultAppliesTo
  )
    ? settings.defaultAppliesTo
    : 'BOTH'
  if (!appliesToMethod(defaultAppliesTo, paymentBucket(paymentMethod))) return 0
  const safeSubtotal = Math.max(0, Math.floor(Number(subtotal) || 0))
  return safeSubtotal >= threshold ? 0 : threshold - safeSubtotal
}
