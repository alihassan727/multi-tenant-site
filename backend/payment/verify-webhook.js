import 'server-only'
import crypto from 'crypto'

// Safepay webhook signature: HMAC-SHA512 (hex) of the RAW body, using the
// endpoint's shared secret from the Safepay dashboard.
// Header: X-SFPY-SIGNATURE
export function verifyWebhookSignature(rawBody, signature, secret) {
  if (
    typeof rawBody !== 'string' ||
    typeof signature !== 'string' ||
    typeof secret !== 'string' ||
    rawBody.length === 0 ||
    signature.length === 0 ||
    secret.length === 0
  ) {
    return false
  }

  const expected = crypto.createHmac('sha512', secret).update(rawBody, 'utf8').digest('hex')
  const expectedBuffer = Buffer.from(expected, 'utf8')
  const givenBuffer = Buffer.from(signature.trim().toLowerCase(), 'utf8')

  if (expectedBuffer.length !== givenBuffer.length) return false
  return crypto.timingSafeEqual(expectedBuffer, givenBuffer)
}
