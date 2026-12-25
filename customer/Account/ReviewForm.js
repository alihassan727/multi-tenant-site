'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createReview } from '../../backend/review/create-review'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { onInvalid } from '../../shared/Validation/validation'

// Validation rules for the review form.
const schema = z.object({
  rating: z
    .number()
    .int()
    .min(1, 'Please choose 1 to 5 stars.')
    .max(5, 'Please choose 1 to 5 stars.'),
  comment: z
    .string()
    .trim()
    .max(500, 'Review is too long. Use 500 characters or less.'),
})

// Star rating and a short comment for ONE delivered product.
export default function ReviewForm({ storeSlug, productId }) {
  const router = useRouter()
  const lock = useFormLock()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { rating: 0, comment: '' },
  })

  const rating = watch('rating')

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const result = await createReview(storeSlug, {
      productId,
      rating: values.rating,
      comment: values.comment,
    })

    lock.release()

    if (!result.ok) {
      toast.error(result.error)
      return
    }

    toast.success('Review sent.')
    reset({ rating: 0, comment: '' })
    router.refresh()
  }

  return (
    <form noValidate className="creview-form" onSubmit={handleSubmit(onSubmit, onInvalid)}>
      <div className="creview-stars" role="group" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            className={`creview-star${value <= rating ? ' is-on' : ''}`}
            onClick={() => setValue('rating', value, { shouldValidate: true })}
            aria-label={`${value} star${value > 1 ? 's' : ''}`}
            aria-pressed={value <= rating}
          >
            ★
          </button>
        ))}
      </div>

      <textarea
        className="creview-input"
        placeholder="How was the product? (optional)"
        rows={2}
        maxLength={500}
        {...register('comment')}
      />

      <button className="cdash-button creview-submit" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Sending...' : 'Submit review'}
      </button>
    </form>
  )
}
