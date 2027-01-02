import 'server-only'
import { formatPrice } from '../product/format-price'
import { storeUrl } from '../store/store-url'

// Sends ONE email through the Resend HTTP API (plain fetch, no package).
// Needs RESEND_API_KEY and EMAIL_FROM in .env. Never throws: it returns
// { ok, error } so an email problem never blocks an order.
export async function sendEmail({ to, subject, text, html }) {
  const apiKey = process.env.RESEND_API_KEY || ''
  const from = process.env.EMAIL_FROM || ''
  if (!apiKey || !from) {
    return { ok: false, error: 'Email is not configured.' }
  }
  if (!to) return { ok: false, error: 'No email address.' }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [to], subject, text, html }),
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) {
      return { ok: false, error: `Email service returned ${response.status}.` }
    }
    return { ok: true }
  } catch {
    return { ok: false, error: 'Could not reach the email service.' }
  }
}

// Owner and customer text is escaped before it goes into email HTML.
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function money(paisa) {
  return `Rs ${formatPrice(paisa)}`
}

function summaryItems(order) {
  return (order.items || []).map((item) => ({
    name: item.variant ? `${item.name} (${item.variant})` : item.name,
    quantity: item.quantity,
    lineTotal: item.price * item.quantity,
  }))
}

function summaryText(order) {
  const rows = summaryItems(order).map(
    (item) => `- ${item.name} x ${item.quantity}: ${money(item.lineTotal)}`
  )
  return [
    ...rows,
    '',
    `Subtotal: ${money(order.subtotal)}`,
    `Delivery: ${order.deliveryCharge > 0 ? money(order.deliveryCharge) : 'Free'}`,
    `Total: ${money(order.total)}`,
  ].join('\n')
}

function summaryHtml(order) {
  const rows = summaryItems(order)
    .map(
      (item) =>
        `<tr><td style="padding:6px 0;">${escapeHtml(item.name)} x ${item.quantity}</td>` +
        `<td style="padding:6px 0;text-align:right;">${escapeHtml(money(item.lineTotal))}</td></tr>`
    )
    .join('')
  return (
    `<table style="width:100%;border-collapse:collapse;font-size:14px;">` +
    `${rows}` +
    `<tr><td style="padding:10px 0 2px;border-top:1px solid #e5e5e5;">Subtotal</td>` +
    `<td style="padding:10px 0 2px;border-top:1px solid #e5e5e5;text-align:right;">${escapeHtml(money(order.subtotal))}</td></tr>` +
    `<tr><td style="padding:2px 0;">Delivery</td>` +
    `<td style="padding:2px 0;text-align:right;">${order.deliveryCharge > 0 ? escapeHtml(money(order.deliveryCharge)) : 'Free'}</td></tr>` +
    `<tr><td style="padding:6px 0;font-weight:700;">Total</td>` +
    `<td style="padding:6px 0;font-weight:700;text-align:right;">${escapeHtml(money(order.total))}</td></tr>` +
    `</table>`
  )
}

function emailHtml({ storeName, heading, body, order }) {
  return (
    `<div style="font-family:Arial,sans-serif;color:#222;max-width:560px;margin:0 auto;line-height:1.5;">` +
    `<h2 style="margin:0 0 4px;">${escapeHtml(storeName)}</h2>` +
    `<h3 style="margin:16px 0 8px;">${escapeHtml(heading)}</h3>` +
    `${body}` +
    `<h4 style="margin:18px 0 6px;">Order #${order.orderNumber} summary</h4>` +
    `${summaryHtml(order)}` +
    `<p style="margin:18px 0 0;font-size:13px;color:#666;">Order placed by ${escapeHtml(order.customerName)}</p>` +
    `</div>`
  )
}

function formatDeadline(date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Karachi',
  }).format(date)
}

// COD order placed: email with the secret Confirm Order link.
export async function sendCodConfirmationEmail({
  storeName,
  storeSlug,
  order,
  confirmToken,
  expiresAt,
}) {
  if (!order.customerEmail) return { ok: false, error: 'No email address.' }

  const link = storeUrl(storeSlug, `/store/${storeSlug}/confirm/${confirmToken}`)
  const deadline = formatDeadline(expiresAt)
  const subject = `Confirm your order #${order.orderNumber} - ${storeName}`

  const text = [
    `Hi ${order.customerName},`,
    '',
    `Thank you for your order #${order.orderNumber} at ${storeName}.`,
    `Please confirm it by pressing the button below (or open this link):`,
    link,
    '',
    `Confirm your order by ${deadline}. If you do not confirm, the order is`,
    `cancelled automatically and the items go back to stock.`,
    '',
    summaryText(order),
  ].join('\n')

  const button =
    `<p style="margin:16px 0;">` +
    `<a href="${escapeHtml(link)}" style="display:inline-block;padding:12px 20px;border-radius:24px;background:#111;color:#fff;text-decoration:none;font-weight:700;">Confirm Order</a>` +
    `</p>`

  const html = emailHtml({
    storeName,
    heading: `Please confirm your order #${order.orderNumber}`,
    body:
      `<p style="margin:0 0 8px;">Hi ${escapeHtml(order.customerName)},</p>` +
      `<p style="margin:0 0 8px;">Thank you for your order at ${escapeHtml(storeName)}. Press the button to confirm it.</p>` +
      `${button}` +
      `<p style="margin:0 0 8px;font-size:13px;color:#666;">Please confirm by ${escapeHtml(deadline)}. If you do not confirm, the order is cancelled automatically and the items go back to stock.</p>`,
    order,
  })

  return sendEmail({ to: order.customerEmail, subject, text, html })
}

// Safepay order: receipt email, sent only after the payment is PAID.
export async function sendSafepayReceiptEmail({ storeName, storeSlug, order }) {
  if (!order.customerEmail) return { ok: false, error: 'No email address.' }

  const guestQuery =
    !order.customerId && order.trackingToken
      ? `?token=${encodeURIComponent(order.trackingToken)}`
      : ''
  const link = storeUrl(storeSlug, `/store/${storeSlug}/order/${order.id}${guestQuery}`)
  const subject = `Order confirmed, payment received - #${order.orderNumber} - ${storeName}`

  const text = [
    `Hi ${order.customerName},`,
    '',
    `Your order #${order.orderNumber} at ${storeName} is confirmed. We received your payment of ${money(order.total)}.`,
    `View your order: ${link}`,
    '',
    summaryText(order),
  ].join('\n')

  const html = emailHtml({
    storeName,
    heading: `Order confirmed, payment received`,
    body:
      `<p style="margin:0 0 8px;">Hi ${escapeHtml(order.customerName)},</p>` +
      `<p style="margin:0 0 8px;">We received your payment of ${escapeHtml(money(order.total))}. Your order #${order.orderNumber} is confirmed.</p>` +
      `<p style="margin:0 0 8px;"><a href="${escapeHtml(link)}" style="color:#111;font-weight:700;">View your order</a></p>`,
    order,
  })

  return sendEmail({ to: order.customerEmail, subject, text, html })
}
