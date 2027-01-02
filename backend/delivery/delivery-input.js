import { z } from 'zod'

// Rules for the Delivery settings form. Money values are paisa (whole numbers).
// 10,000,000 paisa = Rs. 100,000, a sane upper limit for a delivery charge.
export const MAX_DELIVERY_CHARGE = 10000000

export const deliverySchema = z.object({
  deliveryEnabled: z.boolean(),
  defaultDeliveryCharge: z
    .number()
    .int('Delivery charge must be a whole number of paisa.')
    .min(0, 'Delivery charge cannot be negative.')
    .max(MAX_DELIVERY_CHARGE, 'Delivery charge is too large.'),
  freeDeliveryThreshold: z
    .number()
    .int('Free delivery threshold must be a whole number of paisa.')
    .min(0, 'Free delivery threshold cannot be negative.')
    .max(MAX_DELIVERY_CHARGE, 'Free delivery threshold is too large.')
    .nullable(),
  defaultAppliesTo: z.enum(['COD', 'ONLINE', 'BOTH']),
  combineMode: z.enum(['HIGHEST', 'SUM']),
  deliveryNote: z
    .string()
    .trim()
    .max(200, 'Delivery note must be 200 characters or fewer.'),
})

// Server side check: returns { error } or { data } with clean values.
export function readDeliveryInput(input) {
  const parsed = deliverySchema.safeParse(input)
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || 'Please check the form.',
    }
  }
  return { data: parsed.data }
}
