// Shared stock restore for cancelled orders.
// The caller must pass an open Prisma transaction (tx), so the cancel status
// change and the stock move happen in ONE transaction. Two cancels can never
// give the same pieces back twice.

// Sums the quantities per product from the order lines.
export function groupOrderQuantities(items) {
  const qtyByProduct = new Map()
  for (const item of items || []) {
    if (!item.productId) continue
    qtyByProduct.set(
      item.productId,
      (qtyByProduct.get(item.productId) || 0) + item.quantity
    )
  }
  return qtyByProduct
}

// Gives the pieces back (one StockMove of type CANCEL per product).
// Only products of this store can change. Deleted products are skipped.
export async function restoreOrderStock(tx, { storeId, qtyByProduct, note }) {
  if (!qtyByProduct || qtyByProduct.size === 0) return 0

  const owned = await tx.product.findMany({
    where: { id: { in: [...qtyByProduct.keys()] }, storeId },
    select: { id: true },
  })
  const ownedIds = new Set(owned.map((product) => product.id))
  const moves = []

  for (const [productId, qty] of qtyByProduct.entries()) {
    if (!ownedIds.has(productId)) continue
    const updated = await tx.product.update({
      where: { id: productId },
      data: { stock: { increment: qty } },
      select: { stock: true },
    })
    moves.push({
      storeId,
      productId,
      type: 'CANCEL',
      change: qty,
      stockAfter: updated.stock,
      note,
    })
  }

  if (moves.length > 0) {
    await tx.stockMove.createMany({ data: moves })
  }
  return moves.length
}
