import { prisma } from '../prisma'

// Default profile when a store has not saved Store Info yet.
export const EMPTY_STORE_PROFILE = {
  aboutText: '',
  contactEmail: '',
  contactPhone: '',
  whatsappNumber: '',
  address: '',
  facebookUrl: '',
  instagramUrl: '',
  tiktokUrl: '',
  youtubeUrl: '',
  xUrl: '',
}

// Store info of ONE store.
export async function getStoreProfile(storeId) {
  const profile = await prisma.storeProfile.findUnique({ where: { storeId } })
  if (!profile) return { ...EMPTY_STORE_PROFILE }

  return {
    aboutText: profile.aboutText || '',
    contactEmail: profile.contactEmail || '',
    contactPhone: profile.contactPhone || '',
    whatsappNumber: profile.whatsappNumber || '',
    address: profile.address || '',
    facebookUrl: profile.facebookUrl || '',
    instagramUrl: profile.instagramUrl || '',
    tiktokUrl: profile.tiktokUrl || '',
    youtubeUrl: profile.youtubeUrl || '',
    xUrl: profile.xUrl || '',
  }
}
