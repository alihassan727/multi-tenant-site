'use client'

import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { updateHero } from '../../backend/store/update-hero'
import ImagePicker from '../../shared/ImagePicker/ImagePicker'
import HeroPreview from './HeroPreview'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import {
  onInvalid,
  optionalHttpUrl,
  optionalSafeHref,
} from '../../shared/Validation/validation'

// Validation rules for the home page hero.
const schema = z
  .object({
    title: z.string().trim().max(60, 'The title must be 60 characters or fewer.'),
    subtitle: z
      .string()
      .trim()
      .max(160, 'The subtitle must be 160 characters or fewer.'),
    imageUrl: optionalHttpUrl('Upload a hero image first.'),
    buttonLabel: z
      .string()
      .trim()
      .max(40, 'The button text must be 40 characters or fewer.'),
    buttonHref: optionalSafeHref('The button link must start with / or http.'),
  })
  .superRefine((data, ctx) => {
    if (data.buttonLabel && !data.buttonHref) {
      ctx.addIssue({
        code: 'custom',
        path: ['buttonHref'],
        message: 'Add a link for the button, or clear its text.',
      })
    }
  })

// Home page hero editor: image, title, subtitle and one button.
export default function HeroForm({ store }) {
  const router = useRouter()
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
      title: store.heroTitle || '',
      subtitle: store.heroSubtitle || '',
      imageUrl: store.heroImageUrl || '',
      buttonLabel: store.heroButtonLabel || '',
      buttonHref: store.heroButtonHref || '',
    },
  })

  const [title, subtitle, imageUrl, buttonLabel] = watch([
    'title',
    'subtitle',
    'imageUrl',
    'buttonLabel',
  ])

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const result = await updateHero({
      title: values.title,
      subtitle: values.subtitle,
      imageUrl: values.imageUrl,
      buttonLabel: values.buttonLabel,
      buttonHref: values.buttonHref,
    })

    lock.release()

    if (!result.ok) {
      toast.error(result.error)
      return
    }

    toast.success('Saved. The home page is updated.')
    router.refresh()
  }

  return (
    <div className="edit-split">
      <form noValidate className="custom-form" onSubmit={handleSubmit(onSubmit, onInvalid)}>
        <Controller
          control={control}
          name="imageUrl"
          render={({ field }) => (
            <ImagePicker
              label="Hero image"
              value={field.value}
              onChange={field.onChange}
              wide
              hint="Wide images look best, for example 1600 × 700."
            />
          )}
        />

        <div className="custom-field">
          <label className="product-label" htmlFor="heroTitle">
            Hero title
          </label>
          <input
            id="heroTitle"
            className="product-input"
            type="text"
            placeholder="For example: New season, new colours"
            maxLength={60}
            {...register('title')}
          />
          <p className="product-hint">
            Leave it empty to show the store name instead.
          </p>
        </div>

        <div className="custom-field">
          <label className="product-label" htmlFor="heroSubtitle">
            Subtitle <span className="product-optional">(optional)</span>
          </label>
          <textarea
            id="heroSubtitle"
            className="product-textarea"
            placeholder="One short line about your store or this offer."
            rows={2}
            maxLength={160}
            {...register('subtitle')}
          />
        </div>

        <div className="product-row">
          <div className="custom-field">
            <label className="product-label" htmlFor="heroButtonLabel">
              Button text <span className="product-optional">(optional)</span>
            </label>
            <input
              id="heroButtonLabel"
              className="product-input"
              type="text"
              placeholder="Shop now"
              maxLength={40}
              {...register('buttonLabel')}
            />
          </div>

          <div className="custom-field">
            <label className="product-label" htmlFor="heroButtonHref">
              Button link
            </label>
            <input
              id="heroButtonHref"
              className="product-input"
              type="text"
              placeholder="/store/your-store#products"
              {...register('buttonHref')}
            />
          </div>
        </div>

        <button className="product-save" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save hero'}
        </button>
      </form>

      <HeroPreview
        storeName={store.name}
        title={title}
        subtitle={subtitle}
        imageUrl={imageUrl}
        buttonLabel={buttonLabel}
      />
    </div>
  )
}
