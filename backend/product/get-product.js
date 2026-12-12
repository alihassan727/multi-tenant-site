import { prisma } from '../prisma'

// Finds ONE product that belongs to this store, with its photos and options.
// findFirst with BOTH id and storeId: a product from another store is not found.
export async function getProduct(storeId, id) {
  if (!id) return null

  const product = await prisma.product.findFirst({
    where: { id, storeId },
    include: {
      category: { select: { id: true, name: true } },
      images: { orderBy: { position: 'asc' } },
      options: {
        orderBy: { position: 'asc' },
        include: { values: { orderBy: { position: 'asc' } } },
      },
      filterValues: {
        include: { value: { include: { filter: true } } },
      },
    },
  })

  if (!product) return null

  // A flat shape is easier for the form.
  return {
    ...product,
    images: product.images.map((image) => image.url),
    options: product.options.map((option) => ({
      name: option.name,
      values: option.values.map((value) => value.label),
    })),
    // Ids for the form, labels for the product detail page.
    filterValueIds: product.filterValues.map((link) => link.valueId),
    filterTags: product.filterValues.map((link) => ({
      id: link.valueId,
      label: link.value.label,
      filter: link.value.filter.name,
    })),
  }
}
