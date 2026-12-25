'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { updateStock } from '../../backend/inventory/update-stock'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { onInvalid, wholeNumber } from '../../shared/Validation/validation'

// Validation rules for the stock box.
const schema = z.object({
  value: wholeNumber('Stock must be a whole number, zero or more.'),
})

// Small inline form: type the stock of one product and save it.
export default function StockUpdateForm({ id, stock }) {
  const router = useRouter()
  const lock = useFormLock()

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { value: String(stock) },
  })

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const result = await updateStock(id, values.value)
    lock.release()

    if (!result.ok) {
      toast.error(result.error)
      return
    }

    toast.success('Stock saved.')
    // The list is sorted by stock, so refresh it after the save.
    router.refresh()
  }

  return (
    <form noValidate className="stock-form" onSubmit={handleSubmit(onSubmit, onInvalid)}>
      <input
        className="product-input stock-input"
        type="number"
        min="0"
        step="1"
        aria-label="Stock"
        {...register('value')}
      />
      <button className="stock-save" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : 'Save'}
      </button>
    </form>
  )
}
