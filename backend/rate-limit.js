import { headers } from 'next/headers'

// In-memory buckets: key -> { count, resetAt }.
// Best effort only: resets on process restart and is not shared across
// instances. Use Redis (Upstash) for production multi-instance limits.
const buckets = new Map()

export function rateLimit(key, limit, windowMs) {
  const now = Date.now()
  const entry = buckets.get(key)

  if (!entry || entry.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { ok: true }
  }

  if (entry.count >= limit) {
    return { ok: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) }
  }

  entry.count += 1
  return { ok: true }
}

export function clientIp() {
  try {
    const h = headers()
    const forwarded = h.get('x-forwarded-for')
    if (forwarded) return forwarded.split(',')[0].trim()
    const real = h.get('x-real-ip')
    if (real) return real.trim()
  } catch {
    // headers() may be unavailable outside a request scope.
  }
  return 'unknown'
}