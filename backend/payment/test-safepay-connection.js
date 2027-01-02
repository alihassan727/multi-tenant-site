'use server'

import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { decryptSecret } from '../../lib/crypto/payment-secrets'
import { rateLimit } from '../rate-limit'
import { createPassportToken } from './safepay'

// Checks the entered (or saved) Safepay SECRET KEY with a harmless
// passport-token call. It does not verify the public key or webhook secret.
// Returns { ok: true } or { ok: false, error } without leaking the key.
export async function testSafepayConnection(input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const rl = rateLimit(`safepay-test:${user.id}`, 5, 60 * 1000)
  if (!rl.ok) {
    return { ok: false, error: 'Too many tests. Please wait a minute and try again.' }
  }

  const store = await prisma.store.findUnique({ where: { ownerId: user.id } })
  if (!store) return { ok: false, error: 'Store not found.' }

  const mode = input && input.safepayMode === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX'
  const typedSecret = String((input && input.safepaySecretKey) || '').trim()

  let secretKey = typedSecret
  if (secretKey) {
    if (secretKey.length > 500 || /[\s\u0000-\u001f\u007f]/.test(secretKey)) {
      return { ok: false, error: 'The secret key is not valid.' }
    }
  } else {
    const settings = await prisma.storePaymentSettings.findUnique({ where: { storeId: store.id } })
    if (!settings || !settings.safepaySecretKeyEnc) {
      return { ok: false, error: 'Enter the secret key first.' }
    }
    try {
      secretKey = decryptSecret(settings.safepaySecretKeyEnc)
    } catch {
      return { ok: false, error: 'Could not read the saved secret key.' }
    }
  }

  const result = await createPassportToken({ mode, secretKey })
  if (!result.ok) {
    if (result.status === 401 || result.status === 403) {
      return {
        ok: false,
        error: 'Safepay rejected this secret key. Check the mode (Sandbox/Live) and the key.',
      }
    }
    return { ok: false, error: 'Could not verify the secret key with Safepay. Please try again.' }
  }

  return { ok: true }
}
