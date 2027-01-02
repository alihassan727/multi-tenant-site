import 'server-only'

// Server-side helpers for the Safepay API (docs: safepay-docs.netlify.app).
// Keys are sent in headers only and are never logged or returned.

const API_HOSTS = {
  SANDBOX: 'https://sandbox.api.getsafepay.com',
  PRODUCTION: 'https://api.getsafepay.com',
}

// Host of the hosted checkout page.
// TODO: confirm the live URL (docs show getsafepay.com/embedded/ in the SDK
// and getsafepay.com/checkout/pay in an older guide).
const CHECKOUT_HOSTS = {
  SANDBOX: 'https://sandbox.api.getsafepay.com/embedded/',
  PRODUCTION: 'https://getsafepay.com/embedded/',
}

const TIMEOUT_MS = 15000

function apiHost(mode) {
  return API_HOSTS[mode] || API_HOSTS.SANDBOX
}

function checkoutHost(mode) {
  return CHECKOUT_HOSTS[mode] || CHECKOUT_HOSTS.SANDBOX
}

async function postJson(mode, path, secretKey, body) {
  let response
  try {
    response = await fetch(`${apiHost(mode)}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-SFPY-MERCHANT-SECRET': secretKey,
      },
      body: JSON.stringify(body || {}),
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch {
    return { ok: false, status: 0, error: 'Could not reach Safepay. Please try again.' }
  }

  let json = null
  try {
    json = await response.json()
  } catch {
    json = null
  }

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      error: 'Safepay rejected the request. Check the store payment settings.',
    }
  }

  return { ok: true, data: json }
}

// Creates a payment session (tracker). Returns { ok, tracker } or { ok: false, error }.
export async function createPaymentSession({ mode, secretKey, publicKey, amount, orderId }) {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return { ok: false, status: 0, error: 'Invalid payment amount.' }
  }

  const result = await postJson(mode, '/order/payments/v3/', secretKey, {
    merchant_api_key: publicKey,
    intent: 'CYBERSOURCE',
    mode: 'payment',
    entry_mode: 'raw',
    currency: 'PKR',
    amount,
    metadata: {
      source: 'hosted',
      order_id: String(orderId),
    },
    include_fees: false,
  })

  if (!result.ok) return result

  const tracker = result.data && result.data.data && result.data.data.tracker && result.data.data.tracker.token
  if (typeof tracker !== 'string' || !tracker) {
    return { ok: false, status: 0, error: 'Safepay did not return a payment tracker.' }
  }

  return { ok: true, tracker }
}

// Short-lived authentication token for the hosted checkout URL.
export async function createPassportToken({ mode, secretKey }) {
  const result = await postJson(mode, '/client/passport/v1/token', secretKey, {})
  if (!result.ok) return result

  const token = result.data && result.data.data
  if (typeof token !== 'string' || !token) {
    return { ok: false, status: 0, error: 'Safepay did not return an authentication token.' }
  }

  return { ok: true, token }
}

// Builds the hosted checkout URL the same way the official Node SDK does.
export function buildCheckoutUrl({ mode, tracker, tbt, redirectUrl, cancelUrl }) {
  const params = new URLSearchParams({
    environment: mode === 'PRODUCTION' ? 'production' : 'sandbox',
    tracker,
    tbt,
    source: 'hosted',
    redirect_url: redirectUrl,
    cancel_url: cancelUrl,
  })

  return `${checkoutHost(mode)}?${params.toString()}`
}
