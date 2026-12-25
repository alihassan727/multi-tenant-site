'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createCategory } from '../../backend/category/create-category'
import { updateCategory } from '../../backend/category/update-category'
import ImagePicker from '../../shared/ImagePicker/ImagePicker'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { onInvalid, optionalHttpUrl } from '../../shared/Validation/validation'

// Validation rules for the category form.
const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Category name is too short.')
    .max(40, 'Category name must be 40 characters or fewer.'),
  featured: z.boolean(),
  featuredImageUrl: optionalHttpUrl('Upload a category image first.'),
})

// One form for both jobs: add a category, or rename an existing one.
export default function CategoryForm({ category = null }) {
  const router = useRouter()
  const editing = Boolean(category)
  const lock = useFormLock()

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: category ? category.name : '',
      featured: category ? Boolean(category.featured) : false,
      featuredImageUrl: category ? category.featuredImageUrl || '' : '',
    },
  })

  const featured = watch('featured')

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const payload = {
      name: values.name,
      featured: values.featured,
      featuredImageUrl: values.featuredImageUrl,
    }

    const result = editing
      ? await updateCategory(category.id, payload)
      : await createCategory(payload)

    if (!result.ok) {
      lock.release()
      toast.error(result.error)
      return
    }

    toast.success(editing ? 'Category updated.' : 'Category added.')
    // A new category stays on the list page; a rename goes back to the list.
    router.push('/dashboard/categories')
    router.refresh()
  }

  return (
    <form noValidate className="cat-form" onSubmit={handleSubmit(onSubmit, onInvalid)}>
      <div className="cat-field">
        <label className="cat-label" htmlFor="categoryName">
          Category name
        </label>
        <input
          id="categoryName"
          className="cat-input"
          type="text"
          placeholder="For example: Shoes, Phones, Shirts"
          maxLength={40}
          {...register('name')}
        />
      </div>

      <label className="cat-check">
        <input type="checkbox" {...register('featured')} />
        <span>Show this category on the home page</span>
      </label>

      {featured ? (
        <div className="cat-image">
          <Controller
            control={control}
            name="featuredImageUrl"
            render={({ field }) => (
              <ImagePicker
                label="Category card image (optional)"
                value={field.value}
                onChange={field.onChange}
                hint="Shown on the category card on your home page."
              />
            )}
          />
        </div>
      ) : null}

      <div className="cat-actions">
        <button className="cat-save" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : editing ? 'Save name' : 'Add category'}
        </button>
        <Link className="dash-button" href="/dashboard/categories">
          Cancel
        </Link>
      </div>
    </form>
  )
}
