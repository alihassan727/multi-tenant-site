'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { saveDeliverySettings } from '../../backend/delivery/save-delivery-settings'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { onInvalid } from '../../shared/Validation/validation'

// Amount typed in rupees. Empty is allowed only for the threshold field.
const AMOUNT = /^\d+(\.\d{1,2})?$/
const MAX_RUPEES = 100000

function validAmount(value) {
  if (!AMOUNT.test(value)) return false
  return Number(value) <= MAX_RUPEES
}

const schema = z.object({
  deliveryEnabled: z.boolean(),
  defaultDeliveryCharge: z
    .string()
    .trim()
    .refine((v) => v === '' || validAmount(v), 'Enter a valid delivery charge, like 200 or 150.50.'),
  freeDeliveryThreshold: z
    .string()
    .trim()
    .refine(
      (v) => v === '' || validAmount(v),
      'Enter a valid amount, like 5000, or leave it empty.'
    ),
  defaultAppliesTo: z.enum(['COD', 'ONLINE', 'BOTH']),
  combineMode: z.enum(['HIGHEST', 'SUM']),
  deliveryNote: z
    .string()
    .trim()
    .max(200, 'Delivery note must be 200 characters or fewer.'),
})

function toRupees(paisa) {
  if (paisa === null || paisa === undefined) return ''
  return String(paisa / 100)
}

export default function DeliveryForm({ settings }) {
  const router = useRouter()
  const lock = useFormLock()

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      deliveryEnabled: settings.deliveryEnabled,
      defaultDeliveryCharge: toRupees(settings.defaultDeliveryCharge),
      freeDeliveryThreshold: toRupees(settings.freeDeliveryThreshold),
      defaultAppliesTo: settings.defaultAppliesTo,
      combineMode: settings.combineMode,
      deliveryNote: settings.deliveryNote || '',
    },
  })

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const result = await saveDeliverySettings({
      deliveryEnabled: values.deliveryEnabled,
      defaultDeliveryCharge: values.defaultDeliveryCharge
        ? Math.round(Number(values.defaultDeliveryCharge) * 100)
        : 0,
      freeDeliveryThreshold: values.freeDeliveryThreshold
        ? Math.round(Number(values.freeDeliveryThreshold) * 100)
        : null,
      defaultAppliesTo: values.defaultAppliesTo,
      combineMode: values.combineMode,
      deliveryNote: values.deliveryNote,
    })

    lock.release()
    if (!result || !result.ok) {
      toast.error((result && result.error) || 'Could not save delivery settings.')
      return
    }

    toast.success('Delivery settings saved.')
    router.refresh()
  }

  return (
    <form
      noValidate
      className="store-form-card delivery-form"
      onSubmit={handleSubmit(onSubmit, onInvalid)}
    >
      <label className="delivery-check">
        <input type="checkbox" {...register('deliveryEnabled')} />
        <span>
          <strong>Add delivery charges at checkout</strong>
          <small>
            When this is off, products that use the store default have no
            delivery charge. Products with a custom charge still charge it.
          </small>
        </span>
      </label>

      <div className="delivery-row">
        <div className="store-form-field">
          <label className="store-form-label" htmlFor="defaultDeliveryCharge">
            Store delivery charge
          </label>
          <input
            id="defaultDeliveryCharge"
            className="store-form-input"
            type="number"
            min="0"
            step="0.01"
            placeholder="200"
            {...register('defaultDeliveryCharge')}
          />
          <p className="store-form-hint">
            In rupees. Used by products that follow the store default.
          </p>
        </div>

        <div className="store-form-field">
          <label className="store-form-label" htmlFor="freeDeliveryThreshold">
            Free delivery from <span className="store-form-optional">(optional)</span>
          </label>
          <input
            id="freeDeliveryThreshold"
            className="store-form-input"
            type="number"
            min="0"
            step="0.01"
            placeholder="5000"
            {...register('freeDeliveryThreshold')}
          />
          <p className="store-form-hint">
            Order subtotal at or above this amount gets free store-default
            delivery. Leave empty to turn it off.
          </p>
        </div>
      </div>

      <div className="delivery-row">
        <div className="store-form-field">
          <label className="store-form-label" htmlFor="defaultAppliesTo">
            Store charge applies to
          </label>
          <select
            id="defaultAppliesTo"
            className="store-form-input"
            {...register('defaultAppliesTo')}
          >
            <option value="BOTH">Both (COD and online)</option>
            <option value="COD">COD only</option>
            <option value="ONLINE">Online payment only</option>
          </select>
          <p className="store-form-hint">
            The charge can be different for cash on delivery and online payment.
          </p>
        </div>

        <div className="store-form-field">
          <label className="store-form-label" htmlFor="combineMode">
            When the cart has several products
          </label>
          <select
            id="combineMode"
            className="store-form-input"
            {...register('combineMode')}
          >
            <option value="HIGHEST">Use the highest charge</option>
            <option value="SUM">Add all charges</option>
          </select>
          <p className="store-form-hint">
            Each product counts once per order, not per piece.
          </p>
        </div>
      </div>

      <div className="store-form-field">
        <label className="store-form-label" htmlFor="deliveryNote">
          Delivery note <span className="store-form-optional">(optional)</span>
        </label>
        <textarea
          id="deliveryNote"
          className="store-form-textarea"
          rows={2}
          maxLength={200}
          placeholder="For example: Delivery in 2-4 working days."
          {...register('deliveryNote')}
        />
        <p className="store-form-hint">
          Short text shown at checkout and in the store footer.
        </p>
      </div>

      <button className="store-form-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : 'Save delivery settings'}
      </button>
    </form>
  )
}
