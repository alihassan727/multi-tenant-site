'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { setExpectedDelivery } from '../../backend/order/set-expected-delivery'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { onInvalid } from '../../shared/Validation/validation'

// The day must be empty or a real date.
const schema = z.object({
  day: z.string().refine((value) => {
    if (!value) return true
    return !Number.isNaN(new Date(`${value}T12:00:00Z`).getTime())
  }, 'Please choose a valid date.'),
})

// The day the shop expects to deliver. The customer sees this date.
export default function DeliveryDateForm({ orderId, value }) {
  const router = useRouter()
  const lock = useFormLock()

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { day: value || '' },
  })

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const result = await setExpectedDelivery(orderId, values.day)
    lock.release()

    if (!result.ok) {
      toast.error(result.error)
      return
    }

    toast.success('Date saved.')
    router.refresh()
  }

  return (
    <form noValidate className="delivery-date-form" onSubmit={handleSubmit(onSubmit, onInvalid)}>
      <div className="product-field">
        <label className="product-label" htmlFor="expectedDelivery">
          Expected delivery date <span className="product-optional">(optional)</span>
        </label>
        <input
          id="expectedDelivery"
          className="product-input"
          type="date"
          {...register('day')}
        />
      </div>

      <button className="product-save" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : 'Save date'}
      </button>
    </form>
  )
}
