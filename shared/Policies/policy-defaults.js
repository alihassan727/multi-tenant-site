// Store policy labels and editable default templates.
// Plain text only: the storefront shows it as text with line breaks kept.
// Shared by the dashboard form (client) and the storefront pages (server).

export const POLICY_TYPES = ['refund', 'shipping', 'privacy', 'terms']

export const POLICY_LABELS = {
  refund: 'Refund & Return Policy',
  shipping: 'Shipping & Delivery Policy',
  privacy: 'Privacy Policy',
  terms: 'Terms & Conditions',
}

// Which field of StorePolicies holds each type.
export const POLICY_FIELDS = {
  refund: 'refundPolicy',
  shipping: 'shippingPolicy',
  privacy: 'privacyPolicy',
  terms: 'termsPolicy',
}

export const DEFAULT_REFUND_POLICY = `Refund & Return Policy

Returns
- You can ask for a return within 7 days of delivery.
- The item must be unused, in its original condition and packaging.
- Send us your order number and photos of the item.

Refunds
- Once we receive and check the returned item, we send the refund within 7 working days.
- Refunds go back through the same payment method used for the order.

Cancelled orders
- Cash on delivery orders can be cancelled before they are shipped.
- Online payment orders that are not paid inside the 15 minute payment window are cancelled automatically.
- If an online payment reaches us after that time, the store will review the payment and contact you about a refund.

Delivery charges
- Delivery charges are shown at checkout before you pay.
- Delivery charges are not refunded unless the item arrived damaged or wrong.`

export const DEFAULT_SHIPPING_POLICY = `Shipping & Delivery Policy

Dispatch
- Orders are prepared and handed to the courier as soon as possible.
- You can see each step of your order on its order page.

Delivery time
- Delivery time depends on your city and the courier.
- The expected delivery date, when set by the store, is shown on your order page.

Delivery charges
- Delivery charges are shown at checkout before you pay.
- The charge can be different for cash on delivery and online payment.

Cash on delivery
- Pay the courier when your order arrives.
- Please keep the exact amount ready when possible.

Online payment
- Online payment orders must be paid inside the 15 minute payment window.
- An unpaid online payment order is cancelled automatically when the window ends.`

export function defaultPolicyFor(type) {
  if (type === 'refund') return DEFAULT_REFUND_POLICY
  if (type === 'shipping') return DEFAULT_SHIPPING_POLICY
  return ''
}
