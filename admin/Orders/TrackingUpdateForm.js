'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { addTrackingEvent } from '../../backend/order/add-tracking-event'
import {
  ORDER_STEPS,
  nextStatuses,
  orderStatusLabel,
} from '../../backend/order/order-status'
import ImagePicker from '../../shared/ImagePicker/ImagePicker'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import {
  onInvalid,
  optionalHttpUrl,
} from '../../shared/Validation/validation'

// Validation rules for the timeline update form.
const schema = z.object({
  step: z.string().min(1, 'Please choose a step.'),
  happenedAt: z.string().refine((value) => {
    if (!value) return true
    return !Number.isNaN(new Date(value).getTime())
  }, 'Please choose a valid date and time.'),
  note: z.string().trim().max(200, 'The note must be 200 characters or fewer.'),
  imageUrl: optionalHttpUrl('The photo link is not valid.'),
})

// Adds one update to the order timeline: a step, a time, a note, a photo.
// The same action moves the order status to that step.
export default function TrackingUpdateForm({ orderId, status }) {
  const router = useRouter()
  const steps = nextStatuses(status)
  const lock = useFormLock()

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      step: steps[0] || '',
      happenedAt: '',
      note: '',
      imageUrl: '',
    },
  })

  // The browser clock fills the date box after mount, not on the server.
  useEffect(() => {
    const now = new Date()
    const pad = (value) => String(value).padStart(2, '0')
    setValue(
      'happenedAt',
      `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
        now.getDate()
      )}T${pad(now.getHours())}:${pad(now.getMinutes())}`
    )
  }, [setValue])

  if (steps.length === 0) {
    return (
      <p className="order-status-note">
        This order is {orderStatusLabel(status).toLowerCase()}. It cannot move
        again. Its timeline is below.
      </p>
    )
  }

  // Where the order is now, and which step comes next.
  const currentIndex = ORDER_STEPS.indexOf(status)
  const canCancel = steps.includes('CANCELLED')
  const selected = watch('step')

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const result = await addTrackingEvent(orderId, {
      status: values.step,
      happenedAt: values.happenedAt,
      note: values.note,
      imageUrl: values.imageUrl,
    })

    lock.release()

    if (!result.ok) {
      toast.error(result.error)
      return
    }

    toast.success('Timeline update saved.')
    setValue('note', '')
    setValue('imageUrl', '')
    const left = nextStatuses(result.status)
    setValue('step', left[0] || '')
    router.refresh()
  }

  return (
    <form noValidate className="tracking-form" onSubmit={handleSubmit(onSubmit, onInvalid)}>
      <fieldset className="tracking-steps">
        <legend className="product-label">Choose the next step</legend>
        <div className="tracking-step-list">
          {ORDER_STEPS.map((name, index) => {
            const isDone = index < currentIndex
            const isCurrent = index === currentIndex
            // Only the step right after the current one can be picked.
            const canPick = index === currentIndex + 1
            const classes = ['tracking-step']
            if (isDone) classes.push('is-done')
            if (isCurrent) classes.push('is-current')
            if (canPick) classes.push('is-selectable')
            if (canPick && selected === name) classes.push('is-selected')

            return (
              <label key={name} className={classes.join(' ')}>
                {canPick ? (
                  <input type="radio" value={name} {...register('step')} />
                ) : null}
                <span className="tracking-step-dot" aria-hidden="true" />
                <span>{orderStatusLabel(name)}</span>
              </label>
            )
          })}
        </div>

        {canCancel ? (
          <label
            className={`tracking-step is-cancel is-selectable${
              selected === 'CANCELLED' ? ' is-selected' : ''
            }`}
          >
            <input type="radio" value="CANCELLED" {...register('step')} />
            <span className="tracking-step-dot" aria-hidden="true" />
            <span>Cancel order</span>
          </label>
        ) : null}
      </fieldset>

      <div className="product-field">
        <label className="product-label" htmlFor="trackingTime">
          Date and time
        </label>
        <input
          id="trackingTime"
          className="product-input"
          type="datetime-local"
          {...register('happenedAt')}
        />
      </div>

      <div className="product-field">
        <label className="product-label" htmlFor="trackingNote">
          Note for the customer <span className="product-optional">(optional)</span>
        </label>
        <textarea
          id="trackingNote"
          className="product-textarea"
          placeholder="For example: Your order reached our warehouse in Lahore."
          rows={2}
          maxLength={200}
          {...register('note')}
        />
      </div>

      <Controller
        control={control}
        name="imageUrl"
        render={({ field }) => (
          <ImagePicker
            label="Packaging photo (optional)"
            value={field.value}
            onChange={field.onChange}
            hint="The customer sees this photo in the timeline."
          />
        )}
      />

      <button className="product-save" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : 'Add update'}
      </button>
    </form>
  )
}
