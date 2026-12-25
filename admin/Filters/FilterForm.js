'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createFilter } from '../../backend/filter/create-filter'
import { updateFilter } from '../../backend/filter/update-filter'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { onInvalid } from '../../shared/Validation/validation'

const MAX_VALUES = 20

// Adds the text still in the box to the list, without duplicates.
function mergeDraft(values, draft) {
  const finalValues = [...values]
  const clean = draft.trim()
  if (
    clean &&
    !finalValues.some((item) => item.toLowerCase() === clean.toLowerCase())
  ) {
    finalValues.push(clean)
  }
  return finalValues
}

// Validation rules for the filter form.
const schema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Filter name is too short.')
      .max(30, 'Filter name must be 30 characters or fewer.'),
    values: z.array(z.string()),
    draft: z.string(),
  })
  .superRefine((data, ctx) => {
    const finalValues = mergeDraft(data.values, data.draft)

    if (!finalValues.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['values'],
        message: 'Add at least one value, for example M, L or Red.',
      })
    }
    if (finalValues.length > MAX_VALUES) {
      ctx.addIssue({
        code: 'custom',
        path: ['values'],
        message: `One filter can have up to ${MAX_VALUES} values.`,
      })
    }
    if (finalValues.some((value) => value.length > 40)) {
      ctx.addIssue({
        code: 'custom',
        path: ['draft'],
        message: 'A filter value must be 40 characters or fewer.',
      })
    }
  })

// One form for both jobs: add a filter, or change its name and values.
export default function FilterForm({ filter = null }) {
  const router = useRouter()
  const editing = Boolean(filter)
  const lock = useFormLock()

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    watch,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: filter ? filter.name : '',
      values: filter ? filter.values.map((item) => item.label) : [],
      draft: '',
    },
  })

  const values = watch('values')

  function addValue() {
    const value = getValues('draft').trim()
    if (!value) return
    if (values.some((item) => item.toLowerCase() === value.toLowerCase())) {
      setValue('draft', '')
      return
    }

    setValue('values', [...values, value], { shouldValidate: true })
    setValue('draft', '')
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      addValue()
    }
  }

  async function onSubmit(formValues) {
    if (!lock.tryLock()) return

    // An unfinished value in the box is still used: no typing gets lost.
    const finalValues = mergeDraft(formValues.values, formValues.draft)

    const result = editing
      ? await updateFilter(filter.id, { name: formValues.name, values: finalValues })
      : await createFilter({ name: formValues.name, values: finalValues })

    if (!result.ok) {
      lock.release()
      toast.error(result.error)
      return
    }

    toast.success(editing ? 'Filter updated.' : 'Filter added.')
    router.push('/dashboard/filters')
    router.refresh()
  }

  return (
    <form noValidate className="cat-form" onSubmit={handleSubmit(onSubmit, onInvalid)}>
      <div className="cat-field">
        <label className="cat-label" htmlFor="filterName">
          Filter name
        </label>
        <input
          id="filterName"
          className="cat-input"
          type="text"
          placeholder="For example Size, Colour, Brand"
          maxLength={30}
          {...register('name')}
        />
      </div>

      <div className="cat-field">
        <span className="cat-label">Values</span>

        <div className="filter-values">
          {values.map((value, index) => (
            <span className="filter-value" key={value}>
              {value}
              <button
                className="filter-value-x"
                type="button"
                onClick={() =>
                  setValue(
                    'values',
                    values.filter((_, position) => position !== index),
                    { shouldValidate: true }
                  )
                }
                aria-label={`Remove ${value}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>

        <div className="filter-add-row">
          <input
            className="cat-input"
            type="text"
            placeholder="Add a value, then press Enter"
            maxLength={40}
            {...register('draft')}
            onKeyDown={handleKeyDown}
          />
          <button className="cat-save" type="button" onClick={addValue}>
            Add
          </button>
        </div>
        <p className="product-hint">
          {editing
            ? 'Saving replaces the value list. A removed value also leaves its products.'
            : 'Example: Size with S, M, L. You can add more later.'}
        </p>
      </div>

      <div className="cat-actions">
        <button className="cat-save" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : editing ? 'Save filter' : 'Add filter'}
        </button>
        <Link className="dash-button" href="/dashboard/filters">
          Cancel
        </Link>
      </div>
    </form>
  )
}
