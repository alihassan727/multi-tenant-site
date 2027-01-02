// Checks and cleans the product form input.
// Used by both create and update, so the rules live in one place.
// Returns { error } or { data }.

import { isOwnBucketImage } from '../storage/image-url'

const MAX_IMAGES = 5
const MAX_OPTIONS = 4
const MAX_VALUES = 20
const MAX_FILTER_VALUES = 50
const MAX_DELIVERY_CHARGE = 10000000 // 100,000.00 rupees in paisa
const DELIVERY_MODES = ['STORE_DEFAULT', 'CUSTOM', 'FREE']
const DELIVERY_APPLIES = ['COD', 'ONLINE', 'BOTH']

// Keeps only http(s) links that are not empty.
function readImages(input) {
  const list = Array.isArray(input.images) ? input.images : []
  const images = list.map((url) => String(url || '').trim()).filter(Boolean)

  if (images.length > MAX_IMAGES) {
    return { error: `You can add up to ${MAX_IMAGES} images.` }
  }

  for (const url of images) {
    if (!isOwnBucketImage(url)) {
      return { error: 'Every image must be an uploaded file.' }
    }
  }

  return { images }
}

// Options are free text: the admin picks the name and the values.
// Example: "Size" with Small, Medium, Large. Or "Storage" with 128 GB.
function readOptions(input) {
  const list = Array.isArray(input.options) ? input.options : []
  if (list.length > MAX_OPTIONS) {
    return { error: `You can add up to ${MAX_OPTIONS} options.` }
  }

  const options = []
  const usedNames = new Set()

  for (const raw of list) {
    const name = String((raw && raw.name) || '').trim()
    const rawValues = Array.isArray(raw && raw.values) ? raw.values : []
    const values = []

    for (const item of rawValues) {
      const value = String(item || '').trim()
      if (value) values.push(value)
    }

    // A row that is fully empty is skipped, not an error.
    if (!name && values.length === 0) continue

    if (!name) {
      return { error: 'Every option needs a name, for example Size or Color.' }
    }
    if (name.length > 30) {
      return { error: 'An option name must be 30 characters or fewer.' }
    }

    const key = name.toLowerCase()
    if (usedNames.has(key)) {
      return { error: `The option "${name}" is used twice.` }
    }
    usedNames.add(key)

    if (values.length === 0) {
      return { error: `The option "${name}" needs at least one value.` }
    }
    if (values.length > MAX_VALUES) {
      return { error: `One option can have up to ${MAX_VALUES} values.` }
    }

    const seen = new Set()
    const clean = []

    for (const value of values) {
      if (value.length > 40) {
        return { error: 'An option value must be 40 characters or fewer.' }
      }

      const lower = value.toLowerCase()
      if (seen.has(lower)) continue
      seen.add(lower)
      clean.push(value)
    }

    options.push({ name, values: clean })
  }

  return { options }
}

export function readProductInput(input) {
  const name = String(input.name || '').trim()
  const description = String(input.description || '').trim()
  const price = Number(input.price) // already in paisa (sent by the form)
  const stock = Number(input.stock)
  const isActive = input.isActive !== false
  // Empty means "no category". The store owner check happens in create/update.
  const categoryId = input.categoryId ? String(input.categoryId) : null

  if (name.length < 2) return { error: 'Product name is too short.' }
  if (name.length > 80) {
    return { error: 'Product name must be 80 characters or fewer.' }
  }
  if (description.length > 500) {
    return { error: 'Description must be 500 characters or fewer.' }
  }
  if (!Number.isInteger(price) || price < 0) {
    return { error: 'Price must be zero or more.' }
  }
  if (!Number.isInteger(stock) || stock < 0) {
    return { error: 'Stock must be a whole number, zero or more.' }
  }

  // Delivery rule of this product. Amount is sent in paisa, like the price.
  const deliveryChargeMode = DELIVERY_MODES.includes(input.deliveryChargeMode)
    ? input.deliveryChargeMode
    : 'STORE_DEFAULT'
  let deliveryCharge = null
  if (deliveryChargeMode === 'CUSTOM') {
    const amount = Number(input.deliveryCharge)
    if (!Number.isInteger(amount) || amount < 0 || amount > MAX_DELIVERY_CHARGE) {
      return {
        error: 'Enter a valid custom delivery charge (zero or more).',
      }
    }
    deliveryCharge = amount
  }
  const deliveryAppliesTo = DELIVERY_APPLIES.includes(input.deliveryAppliesTo)
    ? input.deliveryAppliesTo
    : 'BOTH'

  const imageResult = readImages(input)
  if (imageResult.error) return { error: imageResult.error }

  const optionResult = readOptions(input)
  if (optionResult.error) return { error: optionResult.error }

  const images = imageResult.images
  const options = optionResult.options

  // Chosen filter values. The store owner check happens in create/update.
  const rawFilters = Array.isArray(input.filterValueIds) ? input.filterValueIds : []
  const filterValueIds = [
    ...new Set(rawFilters.map((item) => String(item || '').trim()).filter(Boolean)),
  ]

  if (filterValueIds.length > MAX_FILTER_VALUES) {
    return { error: `You can pick up to ${MAX_FILTER_VALUES} filter values.` }
  }

  return {
    data: {
      name,
      description: description || null,
      price,
      stock,
      isActive,
      deliveryChargeMode,
      // Only CUSTOM keeps an amount; other modes show no charge.
      deliveryCharge,
      deliveryAppliesTo,
      categoryId,
      filterValueIds,
      // The first image is the cover, so lists can show one picture.
      imageUrl: images[0] || null,
      images: images.map((url, index) => ({ url, position: index })),
      // Each value is nested under its option, so Prisma writes both in one go.
      options: options.map((option, index) => ({
        name: option.name,
        position: index,
        values: {
          create: option.values.map((label, valueIndex) => ({
            label,
            position: valueIndex,
          })),
        },
      })),
    },
  }
}
