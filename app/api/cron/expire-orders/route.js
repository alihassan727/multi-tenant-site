import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { expireUnpaidSafepayOrders } from '../../../../backend/payment/expire-safepay-orders'
import { expireUnconfirmedCodOrders } from '../../../../backend/order/expire-cod-orders'

// Cron endpoint: cancels unpaid Safepay orders whose 15 minute window passed,
// and COD orders that were not confirmed within 24 hours.
// Needs the header "Authorization: Bearer <CRON_SECRET>".
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Compares two secrets in constant time. Both are hashed first so the
// comparison never leaks the secret length.
function sameSecret(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string') return false
  if (!provided || !expected) return false
  const a = crypto.createHash('sha256').update(provided).digest()
  const b = crypto.createHash('sha256').update(expected).digest()
  return crypto.timingSafeEqual(a, b)
}

export async function POST(request) {
  const secret = process.env.CRON_SECRET || ''
  if (!secret) {
    console.error('CRON_SECRET is not set.')
    return NextResponse.json({ ok: false }, { status: 500 })
  }

  const header = request.headers.get('authorization') || ''
  const prefix = 'Bearer '
  const provided = header.startsWith(prefix) ? header.slice(prefix.length) : ''
  if (!sameSecret(provided, secret)) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  try {
    const result = await expireUnpaidSafepayOrders()
    const cod = await expireUnconfirmedCodOrders()
    return NextResponse.json({
      ok: true,
      checked: result.checked,
      cancelled: result.cancelled,
      codChecked: cod.checked,
      codCancelled: cod.cancelled,
    })
  } catch {
    console.error('Cron expire-orders failed.')
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
