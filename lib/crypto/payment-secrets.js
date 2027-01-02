import 'server-only'
import crypto from 'crypto'

// Encrypts and decrypts per-store payment secrets with AES-256-GCM.
// The key comes from PAYMENT_ENCRYPTION_KEY (32 bytes, base64).
// Format: v1:<base64(iv | authTag | ciphertext)>

const ALGORITHM = 'aes-256-gcm'
const IV_BYTES = 12
const TAG_BYTES = 16
const VERSION = 'v1'

function getKey() {
  const raw = process.env.PAYMENT_ENCRYPTION_KEY
  if (!raw) {
    throw new Error('PAYMENT_ENCRYPTION_KEY is missing.')
  }

  const key = Buffer.from(raw, 'base64')
  if (key.length !== 32) {
    throw new Error('PAYMENT_ENCRYPTION_KEY must be 32 bytes (base64).')
  }

  return key
}

export function encryptSecret(plain) {
  if (typeof plain !== 'string' || plain.length === 0) {
    throw new Error('Secret to encrypt is empty.')
  }

  const key = getKey()
  const iv = crypto.randomBytes(IV_BYTES)
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv)
  const ciphertext = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()])
  const authTag = cipher.getAuthTag()

  return `${VERSION}:${Buffer.concat([iv, authTag, ciphertext]).toString('base64')}`
}

export function decryptSecret(payload) {
  if (typeof payload !== 'string' || !payload.startsWith(`${VERSION}:`)) {
    throw new Error('Invalid encrypted secret format.')
  }

  const key = getKey()
  const packed = Buffer.from(payload.slice(VERSION.length + 1), 'base64')
  if (packed.length <= IV_BYTES + TAG_BYTES) {
    throw new Error('Invalid encrypted secret length.')
  }

  const iv = packed.subarray(0, IV_BYTES)
  const authTag = packed.subarray(IV_BYTES, IV_BYTES + TAG_BYTES)
  const ciphertext = packed.subarray(IV_BYTES + TAG_BYTES)

  try {
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv)
    decipher.setAuthTag(authTag)
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8')
  } catch {
    throw new Error('Could not decrypt payment secret.')
  }
}
