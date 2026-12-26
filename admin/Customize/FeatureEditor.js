'use client'

import { useRouter } from 'next/navigation'
import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { saveFeatures } from '../../backend/store/save-features'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { newRowKey, onInvalid } from '../../shared/Validation/validation'

const MAX_FEATURES = 8

// Validation rules for the feature rows.
// A row with no title is a blank row and is skipped on save.
const schema = z
  .object({
    rows: z
      .array(
        z.object({
          key: z.string(),
          title: z
            .string()
            .trim()
            .max(40, 'A feature title must be 40 characters or fewer.'),
          text: z
            .string()
            .trim()
            .max(120, 'A feature text must be 120 characters or fewer.'),
        })
      )
      .max(MAX_FEATURES, `You can add up to ${MAX_FEATURES} features.`),
  })
  .superRefine((data, ctx) => {
    data.rows.forEach((row, index) => {
      if (row.title && row.title.length < 2) {
        ctx.addIssue({
          code: 'custom',
          path: ['rows', index, 'title'],
          message: 'Each feature needs a short title.',
        })
      }
    })
  })

// Editor for the small features strip under the hero.
// Each row has a title and an optional line of text.
export default function FeatureEditor({ features }) {
  const router = useRouter()
  const lock = useFormLock()

  const {
    register,
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      rows: features.map((feature) => ({
        key: feature.id,
        title: feature.title,
        text: feature.text || '',
      })),
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'rows' })

  function addRow() {
    if (fields.length >= MAX_FEATURES) return
    append({ key: newRowKey(), title: '', text: '' })
  }

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const result = await saveFeatures(
      values.rows.map((row) => ({ title: row.title, text: row.text }))
    )

    lock.release()

    if (!result.ok) {
      toast.error(result.error)
      return
    }

    toast.success('Saved. The home page is updated.')
    router.refresh()
  }

  return (
    <form noValidate className="custom-form" onSubmit={handleSubmit(onSubmit, onInvalid)}>
      {fields.length ? (
        <div className="feature-rows">
          {fields.map((field, index) => (
            <div className="feature-row" key={field.id}>
              <div className="feature-row-fields">
                <input
                  className="product-input"
                  type="text"
                  placeholder="Free delivery"
                  maxLength={40}
                  aria-label={`Feature ${index + 1} title`}
                  {...register(`rows.${index}.title`)}
                />
                <input
                  className="product-input"
                  type="text"
                  placeholder="On orders over 2,000 (optional)"
                  maxLength={120}
                  aria-label={`Feature ${index + 1} text`}
                  {...register(`rows.${index}.text`)}
                />
              </div>
              <button
                className="feature-remove"
                type="button"
                onClick={() => remove(index)}
                aria-label="Remove feature"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="custom-empty">
          No features yet. Add one, for example &quot;Cash on delivery&quot;.
        </p>
      )}

      <div className="custom-actions">
        <button
          className="dash-button"
          type="button"
          onClick={addRow}
          disabled={fields.length >= MAX_FEATURES}
        >
          + Add feature
        </button>
        <button className="product-save" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save features'}
        </button>
      </div>
    </form>
  )
}
