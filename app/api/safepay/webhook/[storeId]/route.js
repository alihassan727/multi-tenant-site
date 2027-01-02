import { NextResponse } from 'next/server'
import { rateLimit } from '../../../../../backend/rate-limit'
import { handleSafepayWebhook } from '../../../../../backend/payment/handle-safepay-webhook'

// Safepay webhook for ONE store.
// Raw body is required for the HMAC signature check, so this uses the Node
// runtime and reads the body as text.
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request, { params }) {
  const storeId = String((params && params.storeId) || '')
  if (!storeId) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  // Simple per-store guard. Safepay retries on 429.
  const rl = rateLimit(`safepay-webhook:${storeId}`, 600, 60 * 1000)
  if (!rl.ok) {
    return NextResponse.json({ ok: false }, { status: 429 })
  }

  let rawBody = ''
  try {
    rawBody = await request.text()
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const signature = request.headers.get('x-sfpy-signature') || ''

  try {
    const result = await handleSafepayWebhook({ storeId, rawBody, signature })
    return NextResponse.json({ ok: result.ok }, { status: result.status })
  } catch {
    // Generic log only: no payload, no signature, no secrets.
    console.error('Safepay webhook could not be processed.')
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
