'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { encryptSecret } from '../../lib/crypto/payment-secrets'

// A key is plain text with no spaces or control characters.
// Returns '' for empty input, the cleaned value, or null when invalid.
function cleanKey(value) {
  const text = String(value || '').trim()
  if (!text) return ''
  if (text.length > 500) return null
  if (/[\s\u0000-\u001f\u007f]/.test(text)) return null
  return text
}

// Saves the payment settings of the logged-in owner's store.
// Empty secret fields keep the saved value.
// Returns { ok: true } or { ok: false, error }.
export async function savePaymentSettings(input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  // The store comes from the ownerId, never from the client.
  const store = await prisma.store.findUnique({ where: { ownerId: user.id } })
  if (!store) return { ok: false, error: 'Store not found.' }

  const safepayEnabled = Boolean(input && input.safepayEnabled)
  const codEnabled = Boolean(input && input.codEnabled)
  const safepayMode = input && input.safepayMode === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX'

  const publicKey = cleanKey(input && input.safepayPublicKey)
  if (publicKey === null) return { ok: false, error: 'The public key is not valid.' }
  const secretKey = cleanKey(input && input.safepaySecretKey)
  if (secretKey === null) return { ok: false, error: 'The secret key is not valid.' }
  const webhookSecret = cleanKey(input && input.safepayWebhookSecret)
  if (webhookSecret === null) return { ok: false, error: 'The webhook secret is not valid.' }

  const existing = await prisma.storePaymentSettings.findUnique({ where: { storeId: store.id } })

  let secretKeyEnc = (existing && existing.safepaySecretKeyEnc) || null
  let webhookSecretEnc = (existing && existing.safepayWebhookSecretEnc) || null
  try {
    if (secretKey) secretKeyEnc = encryptSecret(secretKey)
    if (webhookSecret) webhookSecretEnc = encryptSecret(webhookSecret)
  } catch (error) {
    const message = String((error && error.message) || '')
    if (message.includes('PAYMENT_ENCRYPTION_KEY')) {
      return { ok: false, error: 'PAYMENT_ENCRYPTION_KEY is missing or invalid on the server.' }
    }
    return { ok: false, error: 'Could not encrypt the payment keys.' }
  }

  // Safepay cannot be enabled without all three keys.
  if (safepayEnabled) {
    if (!publicKey) return { ok: false, error: 'Enter the Safepay public key first.' }
    if (!secretKeyEnc) return { ok: false, error: 'Enter the Safepay secret key first.' }
    if (!webhookSecretEnc) return { ok: false, error: 'Enter the Safepay webhook secret first.' }
  }

  const data = {
    safepayEnabled,
    safepayMode,
    safepayPublicKey: publicKey || null,
    safepaySecretKeyEnc: secretKeyEnc,
    safepayWebhookSecretEnc: webhookSecretEnc,
    codEnabled,
  }

  try {
    await prisma.storePaymentSettings.upsert({
      where: { storeId: store.id },
      create: { storeId: store.id, ...data },
      update: data,
    })
  } catch {
    return { ok: false, error: 'Could not save the payment settings. Please try again.' }
  }

  revalidatePath('/dashboard/payments')
  revalidatePath(`/store/${store.slug}/checkout`)
  return { ok: true }
}
