import { z } from 'zod'
import { checkSlug } from './slug'
import { uploadedImagePrefix } from '../storage/image-url'

// Shared rules for the create-store form.
// One Zod schema is used by the browser form AND the server action,
// so client and server checks can never get out of sync.

// Values that the logo editor offers. They are also saved in the database.
export const LOGO_FONTS = [
  'system',
  'rounded',
  'serif',
  'mono',
  'display',
  'condensed',
  'elegant',
  'handwritten',
]
export const LOGO_SHAPES = ['rounded', 'circle', 'square']

const HEX_COLOR = /^#[0-9a-f]{6}$/i

const colorField = z
  .string()
  .trim()
  .regex(HEX_COLOR, 'Pick a valid color.')

export const storeSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Store name is too short.')
      .max(60, 'Store name must be 60 characters or fewer.'),
    slug: z
      .string()
      .trim()
      .min(1, 'Please enter a store address.')
      .refine((value) => !checkSlug(value), (value) => ({
        message: checkSlug(value) || 'Invalid store address.',
      })),
    description: z
      .string()
      .trim()
      .max(300, 'Description must be 300 characters or fewer.'),
    logo: z.object({
      logoType: z.enum(['TEXT', 'IMAGE']).default('TEXT'),
      logoText: z
        .string()
        .trim()
        .max(20, 'Logo text must be 20 characters or fewer.')
        .default(''),
      logoFont: z.enum(LOGO_FONTS).default('system'),
      logoColor: colorField.default('#ffffff'),
      logoBackground: z
        .union([z.literal('transparent'), colorField])
        .default('#0d4a43'),
      logoShape: z.enum(LOGO_SHAPES).default('rounded'),
      logoImageUrl: z.string().trim().default(''),
    }),
  })
  .superRefine((data, ctx) => {
    if (data.logo.logoType !== 'IMAGE') return

    // Only an image from our own bucket is accepted.
    const prefix = uploadedImagePrefix()
    const url = data.logo.logoImageUrl
    const isUploaded = prefix
      ? url.startsWith(prefix)
      : /^https?:\/\/.+/i.test(url)

    if (!isUploaded) {
      ctx.addIssue({
        code: 'custom',
        path: ['logo', 'logoImageUrl'],
        message: 'Upload the logo image with the Choose image button.',
      })
    }
  })

// Server side check: returns { error } or { data } with clean values.
export function readStoreInput(input) {
  const parsed = storeSchema.safeParse(input)

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || 'Please check the form.',
    }
  }

  return { data: parsed.data }
}
