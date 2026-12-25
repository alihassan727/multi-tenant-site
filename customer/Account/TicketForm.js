'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createTicket } from '../../backend/ticket/create-ticket'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { onInvalid } from '../../shared/Validation/validation'

// Validation rules for the support ticket form.
const schema = z.object({
  subject: z
    .string()
    .trim()
    .min(3, 'Please write a subject.')
    .max(120, 'Subject is too long. Use 120 characters or less.'),
  message: z
    .string()
    .trim()
    .min(10, 'Please describe your problem in a few words.')
    .max(1000, 'Message is too long. Use 1000 characters or less.'),
  orderId: z.string(),
})

// New support ticket: subject, message and an optional order.
export default function TicketForm({ storeSlug, orders }) {
  const router = useRouter()
  const lock = useFormLock()

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { subject: '', message: '', orderId: '' },
  })

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const result = await createTicket(storeSlug, {
      subject: values.subject,
      message: values.message,
      orderId: values.orderId,
    })

    lock.release()

    if (!result.ok) {
      toast.error(result.error)
      return
    }

    toast.success('Ticket sent.')
    reset({ subject: '', message: '', orderId: '' })
    router.refresh()
  }

  return (
    <form noValidate className="cticket-form" onSubmit={handleSubmit(onSubmit, onInvalid)}>
      <div className="cdash-field">
        <label className="cdash-label" htmlFor="ticketSubject">
          Subject
        </label>
        <input
          id="ticketSubject"
          className="cdash-input"
          type="text"
          placeholder="For example: My order is late"
          maxLength={120}
          {...register('subject')}
        />
      </div>

      {orders.length ? (
        <div className="cdash-field">
          <label className="cdash-label" htmlFor="ticketOrder">
            Order <span className="cdash-hint">(optional)</span>
          </label>
          <select
            id="ticketOrder"
            className="cdash-input"
            {...register('orderId')}
          >
            <option value="">No order</option>
            {orders.map((order) => (
              <option key={order.id} value={order.id}>
                #{order.orderNumber}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="cdash-field">
        <label className="cdash-label" htmlFor="ticketMessage">
          Message
        </label>
        <textarea
          id="ticketMessage"
          className="cdash-input"
          placeholder="Tell the store what happened."
          rows={4}
          maxLength={1000}
          {...register('message')}
        />
      </div>

      <button className="cdash-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Sending...' : 'Send ticket'}
      </button>
    </form>
  )
}
