'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createOrder } from '../../backend/order/create-order'
import { previewDelivery } from '../../backend/delivery/preview-delivery'
import { startSafepayCheckout } from '../../backend/payment/start-safepay-checkout'
import { useCart } from '../Cart/CartContext'
import { formatPrice } from '../../backend/product/format-price'
import {
  onInvalid,
  optionalEmail,
} from '../../shared/Validation/validation'

// Validation rules for the checkout form.
const schema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your name.'),
  phone: z.string().trim().min(5, 'Please enter your phone number.'),
  email: optionalEmail('Enter a valid email address.'),
  address: z.string().trim().min(5, 'Please enter your address.'),
  note: z.string().trim(),
})

export default function CheckoutForm({
  storeSlug,
  storeId,
  customer,
  paymentOptions,
  deliveryNote = '',
}) {
  const router = useRouter()
  const { items, total, clear } = useCart()
  const base = `/store/${storeSlug}`

  const codEnabled = Boolean(paymentOptions && paymentOptions.codEnabled)
  const safepayEnabled = Boolean(paymentOptions && paymentOptions.safepayEnabled)
  const hasMethod = codEnabled || safepayEnabled

  const [paymentMethod, setPaymentMethod] = useState(
    safepayEnabled && !codEnabled ? 'SAFEPAY' : 'COD'
  )

  // Delivery preview from the server. It is recomputed from DB data when the
  // cart or the payment method changes. The order uses the same calculation.
  const [preview, setPreview] = useState(null)
  const [previewLoading, setPreviewLoading] = useState(false)

  // Order lock: stays ON after a successful order until the page changes,
  // so the button never turns on again and makes a second order.
  const [submitting, setSubmitting] = useState(false)
  const submitLock = useRef(false)
  const idempotencyKey = useRef(null)
  const activeMethod = hasMethod ? paymentMethod : 'COD'
  const itemsKey = items
    .map((item) => `${item.productId}:${item.quantity}`)
    .join('|')

  useEffect(() => {
    let cancelled = false
    setPreviewLoading(true)

    previewDelivery(
      storeSlug,
      items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      activeMethod
    )
      .then((result) => {
        if (!cancelled && result && result.ok) setPreview(result)
      })
      .catch(() => {
        // Keep the old preview when the request fails.
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false)
      })

    return () => {
      cancelled = true
    }
    // itemsKey stands for the cart lines of items.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey, activeMethod, storeSlug])

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: customer ? customer.fullName || '' : '',
      phone: '',
      email: customer ? customer.email || '' : '',
      address: '',
      note: '',
    },
  })

  function unlock() {
    submitLock.current = false
    setSubmitting(false)
  }

  async function onSubmit(values) {
    if (submitLock.current) return
    if (items.length === 0) {
      toast.error('Your cart is empty.')
      return
    }

    submitLock.current = true
    setSubmitting(true)

    // One key per checkout attempt. The server returns the same order for
    // this key, so a retry or a double request cannot make two orders.
    if (!idempotencyKey.current) {
      idempotencyKey.current =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random()
              .toString(36)
              .slice(2)}`
    }

    const method = hasMethod ? paymentMethod : 'COD'

    let result
    try {
      result = await createOrder(storeSlug, {
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          options: item.options,
        })),
        customer: {
          fullName: values.fullName,
          phone: values.phone,
          email: values.email,
          address: values.address,
          note: values.note,
        },
        paymentMethod: method,
        idempotencyKey: idempotencyKey.current,
      })
    } catch {
      unlock()
      toast.error('Could not place the order. Please try again.')
      return
    }

    if (!result || !result.ok) {
      unlock()
      toast.error((result && result.error) || 'Could not place the order.')
      return
    }

    // The order exists and stock is reserved, so the cart can be emptied now.
    clear()

    const token = result.trackingToken ? `?token=${encodeURIComponent(result.trackingToken)}` : ''
    const orderUrl = `${base}/order/${result.orderId}${token}`

    if (result.paymentMethod === 'SAFEPAY') {
      let payment
      try {
        payment = await startSafepayCheckout(
          storeSlug,
          result.orderId,
          result.trackingToken || ''
        )
      } catch {
        payment = null
      }

      if (payment && payment.ok && payment.checkoutUrl) {
        toast.success(`Order #${result.orderNumber} placed. Opening Safepay...`)
        window.location.href = payment.checkoutUrl
        return
      }

      toast.error((payment && payment.error) || 'Could not start Safepay checkout.')
      toast.message('Your order is saved. Use "Pay now" on the order page to try again.')
      router.push(orderUrl)
      router.refresh()
      return
    }

    toast.success(`Order #${result.orderNumber} placed.`)
    router.push(orderUrl)
    router.refresh()
  }

  return (
    <div className="checkout-card">
      <h1 className="checkout-title">Checkout</h1>
      <p className="checkout-subtitle">Enter your details to place the order.</p>

      <form noValidate onSubmit={handleSubmit(onSubmit, onInvalid)}>
        <div className="checkout-field">
          <label className="checkout-label" htmlFor="cname">
            Full name
          </label>
          <input
            id="cname"
            className="checkout-input"
            type="text"
            {...register('fullName')}
          />
        </div>

        <div className="checkout-field">
          <label className="checkout-label" htmlFor="cphone">
            Phone
          </label>
          <input
            id="cphone"
            className="checkout-input"
            type="tel"
            {...register('phone')}
          />
        </div>

        <div className="checkout-field">
          <label className="checkout-label" htmlFor="cemail">
            Email (optional)
          </label>
          <input
            id="cemail"
            className="checkout-input"
            type="email"
            {...register('email')}
          />
        </div>

        <div className="checkout-field">
          <label className="checkout-label" htmlFor="caddress">
            Address
          </label>
          <textarea
            id="caddress"
            className="checkout-input"
            rows={3}
            {...register('address')}
          />
        </div>

        <div className="checkout-field">
          <label className="checkout-label" htmlFor="cnote">
            Note (optional)
          </label>
          <textarea
            id="cnote"
            className="checkout-input"
            rows={2}
            {...register('note')}
          />
        </div>

        {!hasMethod ? (
          <p className="checkout-error">
            This store has not enabled any payment method yet. Please contact the
            store.
          </p>
        ) : (
          <div className="checkout-field">
            <span className="checkout-label">Payment method</span>
            <div className="checkout-methods">
              {codEnabled ? (
                <label
                  className={`checkout-method${paymentMethod === 'COD' ? ' is-active' : ''}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === 'COD'}
                    onChange={() => setPaymentMethod('COD')}
                  />
                  <span>
                    <strong>Cash on delivery</strong>
                    <small>Pay when the order arrives.</small>
                  </span>
                </label>
              ) : null}

              {safepayEnabled ? (
                <label
                  className={`checkout-method${paymentMethod === 'SAFEPAY' ? ' is-active' : ''}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="SAFEPAY"
                    checked={paymentMethod === 'SAFEPAY'}
                    onChange={() => setPaymentMethod('SAFEPAY')}
                  />
                  <span>
                    <strong>Pay online with Safepay</strong>
                    <small>Card or wallet. You will go to Safepay&apos;s secure page.</small>
                  </span>
                </label>
              ) : null}
            </div>
          </div>
        )}

        <div className="checkout-summary-lines">
          <div className="checkout-summary-line">
            <span>Subtotal</span>
            <span>{preview ? formatPrice(preview.subtotal) : '...'}</span>
          </div>
          <div className="checkout-summary-line">
            <span>Delivery</span>
            <span>
              {preview
                ? preview.deliveryCharge > 0
                  ? formatPrice(preview.deliveryCharge)
                  : 'Free'
                : '...'}
            </span>
          </div>
          {preview && preview.amountToFreeDelivery > 0 ? (
            <p className="checkout-summary-hint">
              Add {formatPrice(preview.amountToFreeDelivery)} more for free delivery.
            </p>
          ) : null}
        </div>

        <div className="checkout-summary">
          <span>Total</span>
          <span>
            {preview ? formatPrice(preview.total) : formatPrice(total)}
          </span>
        </div>

        {(preview && preview.deliveryNote) || deliveryNote ? (
          <p className="checkout-delivery-note">
            {(preview && preview.deliveryNote) || deliveryNote}
          </p>
        ) : null}

        {previewLoading ? (
          <p className="checkout-summary-loading">Updating totals...</p>
        ) : null}

        <button
          className="checkout-button"
          type="submit"
          disabled={submitting || isSubmitting || !hasMethod}
        >
          {submitting || isSubmitting
            ? 'Placing order...'
            : paymentMethod === 'SAFEPAY' && safepayEnabled
              ? 'Place order and pay'
              : 'Place order'}
        </button>
      </form>
    </div>
  )
}
