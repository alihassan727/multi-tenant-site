import { prisma } from '../prisma'

// Default settings when a store has not saved delivery settings yet.
export const DEFAULT_DELIVERY_SETTINGS = {
  deliveryEnabled: false,
  defaultDeliveryCharge: 0,
  freeDeliveryThreshold: null,
  defaultAppliesTo: 'BOTH',
  combineMode: 'HIGHEST',
  deliveryNote: '',
}

// Delivery settings of ONE store for the dashboard form.
export async function getDeliverySettings(storeId) {
  const settings = await prisma.storeDeliverySettings.findUnique({
    where: { storeId },
  })
  if (!settings) return { ...DEFAULT_DELIVERY_SETTINGS }

  return {
    deliveryEnabled: settings.deliveryEnabled,
    defaultDeliveryCharge: settings.defaultDeliveryCharge,
    freeDeliveryThreshold: settings.freeDeliveryThreshold,
    defaultAppliesTo: settings.defaultAppliesTo,
    combineMode: settings.combineMode,
    deliveryNote: settings.deliveryNote || '',
  }
}
