'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createOrder } from '../../backend/order/create-order'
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

export default function CheckoutForm({ storeSlug, storeId, customer }) {
  const router = useRouter()
  const { items, total, clear } = useCart()
  const base = `/store/${storeSlug}`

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

  async function onSubmit(values) {
    if (items.length === 0) {
      toast.error('Your cart is empty.')
      return
    }

    const result = await createOrder(storeSlug, {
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
    })

    if (!result || !result.ok) {
      toast.error((result && result.error) || 'Could not place the order.')
      return
    }

    clear()
    toast.success(`Order #${result.orderNumber} placed.`)
    const token = result.trackingToken ? `?token=${encodeURIComponent(result.trackingToken)}` : ''
    router.push(`${base}/order/${result.orderId}${token}`)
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

        <div className="checkout-summary">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>

        <button className="checkout-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Placing order...' : 'Place order'}
        </button>
      </form>
    </div>
  )
}
