import { z } from 'zod'

// Rules for the Store Info form. Optional fields may stay empty.
// Links must be https:// and belong to the expected platform.
// WhatsApp is stored as digits only, for https://wa.me/<digits>.

const PLATFORM_HOSTS = {
  facebookUrl: ['facebook.com'],
  instagramUrl: ['instagram.com'],
  tiktokUrl: ['tiktok.com'],
  youtubeUrl: ['youtube.com', 'youtu.be'],
  xUrl: ['x.com', 'twitter.com'],
}

// Returns the clean https URL, '' for empty, or null when it is not valid.
function cleanPlatformUrl(value, hosts) {
  const text = String(value || '').trim()
  if (!text) return ''
  if (text.length > 500) return null

  let url
  try {
    url = new URL(text)
  } catch {
    return null
  }

  if (url.protocol !== 'https:') return null
  const host = url.hostname.toLowerCase()
  const ok = hosts.some((allowed) => host === allowed || host.endsWith(`.${allowed}`))
  if (!ok) return null
  return url.toString()
}

// WhatsApp number: keep digits only. Returns '' for empty, null when invalid.
function cleanWhatsapp(value) {
  const text = String(value || '').trim()
  if (!text) return ''
  const digits = text.replace(/[\s+\-()]/g, '')
  if (!/^\d{7,15}$/.test(digits)) return null
  return digits
}

export const storeProfileSchema = z.object({
  aboutText: z
    .string()
    .trim()
    .max(5000, 'About text must be 5000 characters or fewer.'),
  contactEmail: z
    .string()
    .trim()
    .refine(
      (value) => !value || z.email().safeParse(value).success,
      'Enter a valid email address.'
    ),
  contactPhone: z
    .string()
    .trim()
    .max(30, 'Phone number must be 30 characters or fewer.'),
  whatsappNumber: z
    .string()
    .trim()
    .refine(
      (value) => cleanWhatsapp(value) !== null,
      'Enter a valid WhatsApp number (digits, 7 to 15).'
    ),
  address: z.string().trim().max(300, 'Address must be 300 characters or fewer.'),
  facebookUrl: z.string().trim().refine((v) => cleanPlatformUrl(v, PLATFORM_HOSTS.facebookUrl) !== null, 'Enter a valid https://facebook.com link.'),
  instagramUrl: z.string().trim().refine((v) => cleanPlatformUrl(v, PLATFORM_HOSTS.instagramUrl) !== null, 'Enter a valid https://instagram.com link.'),
  tiktokUrl: z.string().trim().refine((v) => cleanPlatformUrl(v, PLATFORM_HOSTS.tiktokUrl) !== null, 'Enter a valid https://tiktok.com link.'),
  youtubeUrl: z.string().trim().refine((v) => cleanPlatformUrl(v, PLATFORM_HOSTS.youtubeUrl) !== null, 'Enter a valid https://youtube.com link.'),
  xUrl: z.string().trim().refine((v) => cleanPlatformUrl(v, PLATFORM_HOSTS.xUrl) !== null, 'Enter a valid https://x.com link.'),
})

// Server side check: returns { error } or { data } with clean values.
export function readStoreProfileInput(input) {
  const parsed = storeProfileSchema.safeParse(input)
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || 'Please check the form.',
    }
  }

  const value = parsed.data
  return {
    data: {
      aboutText: value.aboutText || null,
      contactEmail: value.contactEmail || null,
      contactPhone: value.contactPhone || null,
      whatsappNumber: cleanWhatsapp(value.whatsappNumber) || null,
      address: value.address || null,
      facebookUrl: cleanPlatformUrl(value.facebookUrl, PLATFORM_HOSTS.facebookUrl) || null,
      instagramUrl: cleanPlatformUrl(value.instagramUrl, PLATFORM_HOSTS.instagramUrl) || null,
      tiktokUrl: cleanPlatformUrl(value.tiktokUrl, PLATFORM_HOSTS.tiktokUrl) || null,
      youtubeUrl: cleanPlatformUrl(value.youtubeUrl, PLATFORM_HOSTS.youtubeUrl) || null,
      xUrl: cleanPlatformUrl(value.xUrl, PLATFORM_HOSTS.xUrl) || null,
    },
  }
}
