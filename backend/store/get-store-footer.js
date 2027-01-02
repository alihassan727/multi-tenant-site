import { prisma } from '../prisma'

// Everything the storefront footer needs, for ONE store.
// Store relations are joined by storeId, so no other store's rows appear.
export async function getStoreFooter(slug) {
  if (!slug) return null

  const now = new Date()
  const store = await prisma.store.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      name: true,
      categories: {
        orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
        take: 5,
        select: { id: true, name: true },
      },
      sales: {
        where: {
          isActive: true,
          AND: [
            { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
            { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
          ],
        },
        orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
        take: 1,
        select: { id: true, title: true },
      },
      paymentSettings: {
        select: {
          codEnabled: true,
          safepayEnabled: true,
          safepayPublicKey: true,
          safepaySecretKeyEnc: true,
          safepayWebhookSecretEnc: true,
        },
      },
      deliverySettings: { select: { deliveryNote: true } },
      profile: {
        select: {
          contactEmail: true,
          contactPhone: true,
          whatsappNumber: true,
          address: true,
          facebookUrl: true,
          instagramUrl: true,
          tiktokUrl: true,
          youtubeUrl: true,
          xUrl: true,
        },
      },
      policies: { select: { privacyPolicy: true, termsPolicy: true } },
    },
  })
  if (!store) return null

  const payment = store.paymentSettings
  const safepayReady = Boolean(
    payment &&
      payment.safepayEnabled &&
      payment.safepayPublicKey &&
      payment.safepaySecretKeyEnc &&
      payment.safepayWebhookSecretEnc
  )

  return {
    slug: store.slug,
    name: store.name,
    categories: store.categories,
    sale: store.sales[0] || null,
    codEnabled: payment ? payment.codEnabled : true,
    safepayEnabled: safepayReady,
    deliveryNote: (store.deliverySettings && store.deliverySettings.deliveryNote) || '',
    profile: store.profile || null,
    hasPrivacyPolicy: Boolean(store.policies && store.policies.privacyPolicy),
    hasTermsPolicy: Boolean(store.policies && store.policies.termsPolicy),
  }
}
