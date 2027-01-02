import 'server-only'
import { prisma } from '../prisma'
import { decryptSecret } from '../../lib/crypto/payment-secrets'

// Last 4 characters of a secret, for the dashboard display only.
function maskLast4(encrypted) {
  if (!encrypted) return ''
  try {
    const plain = decryptSecret(encrypted)
    return `••••••••${plain.slice(-4)}`
  } catch {
    return '••••••••'
  }
}

// Payment settings for the dashboard. Secrets are NEVER returned, only masks.
export async function getPaymentSettingsForDashboard(storeId) {
  const settings = await prisma.storePaymentSettings.findUnique({ where: { storeId } })

  if (!settings) {
    return {
      safepayEnabled: false,
      safepayMode: 'SANDBOX',
      safepayPublicKey: '',
      hasSecretKey: false,
      secretKeyMask: '',
      hasWebhookSecret: false,
      webhookSecretMask: '',
      codEnabled: true,
    }
  }

  return {
    safepayEnabled: settings.safepayEnabled,
    safepayMode: settings.safepayMode,
    safepayPublicKey: settings.safepayPublicKey || '',
    hasSecretKey: Boolean(settings.safepaySecretKeyEnc),
    secretKeyMask: maskLast4(settings.safepaySecretKeyEnc),
    hasWebhookSecret: Boolean(settings.safepayWebhookSecretEnc),
    webhookSecretMask: maskLast4(settings.safepayWebhookSecretEnc),
    codEnabled: settings.codEnabled,
  }
}

// Which payment methods the checkout may show. No secrets leave the server.
export async function getCheckoutPaymentOptions(storeId) {
  const settings = await prisma.storePaymentSettings.findUnique({
    where: { storeId },
    select: {
      safepayEnabled: true,
      safepayPublicKey: true,
      safepaySecretKeyEnc: true,
      safepayWebhookSecretEnc: true,
      codEnabled: true,
    },
  })

  if (!settings) {
    return { codEnabled: true, safepayEnabled: false }
  }

  const safepayReady = Boolean(
    settings.safepayEnabled &&
      settings.safepayPublicKey &&
      settings.safepaySecretKeyEnc &&
      settings.safepayWebhookSecretEnc
  )

  return { codEnabled: settings.codEnabled, safepayEnabled: safepayReady }
}
