'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createAd } from '../../backend/ad/create-ad'
import { updateAd } from '../../backend/ad/update-ad'
import ImagePicker from '../../shared/ImagePicker/ImagePicker'
import AdPreview from './AdPreview'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import {
  onInvalid,
  optionalHttpUrl,
  optionalSafeHref,
  wholeNumber,
} from '../../shared/Validation/validation'

// Validation rules for the advertisement form.
const schema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, 'Advertisement title is too short.')
      .max(60, 'Title must be 60 characters or fewer.'),
    text: z.string().trim().max(200, 'Text must be 200 characters or fewer.'),
    imageUrl: optionalHttpUrl('Upload an advertisement image first.'),
    linkUrl: optionalSafeHref('The link must start with / or http.'),
    linkLabel: z
      .string()
      .trim()
      .max(30, 'The button text must be 30 characters or fewer.'),
    isActive: z.boolean(),
    position: wholeNumber('Order must be a whole number from 0 to 99.').refine(
      (value) => Number(value) <= 99,
      'Order must be a whole number from 0 to 99.'
    ),
  })
  .superRefine((data, ctx) => {
    if (data.linkLabel && !data.linkUrl) {
      ctx.addIssue({
        code: 'custom',
        path: ['linkUrl'],
        message: 'Add a link for the button, or clear its text.',
      })
    }
  })

// One form for both jobs: add an advertisement, or edit an existing one.
export default function AdForm({ ad = null }) {
  const router = useRouter()
  const editing = Boolean(ad)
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
      title: ad ? ad.title : '',
      text: ad ? ad.text || '' : '',
      imageUrl: ad ? ad.imageUrl || '' : '',
      linkUrl: ad ? ad.linkUrl || '' : '',
      linkLabel: ad ? ad.linkLabel || '' : '',
      position: ad ? String(ad.position) : '0',
      isActive: ad ? ad.isActive : true,
    },
  })

  const [title, text, imageUrl, linkLabel] = watch([
    'title',
    'text',
    'imageUrl',
    'linkLabel',
  ])

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const payload = {
      title: values.title,
      text: values.text,
      imageUrl: values.imageUrl,
      linkUrl: values.linkUrl,
      linkLabel: values.linkLabel,
      isActive: values.isActive,
      position: Number(values.position),
    }

    const result = editing ? await updateAd(ad.id, payload) : await createAd(payload)

    if (!result.ok) {
      lock.release()
      toast.error(result.error)
      return
    }

    toast.success(editing ? 'Advertisement updated.' : 'Advertisement added.')
    router.push('/dashboard/ads')
    router.refresh()
  }

  return (
    <div className="edit-split">
      <form noValidate className="product-form" onSubmit={handleSubmit(onSubmit, onInvalid)}>
        <div className="product-field">
          <label className="product-label" htmlFor="adTitle">
            Title
          </label>
          <input
            id="adTitle"
            className="product-input"
            type="text"
            placeholder="For example: Free delivery this week"
            maxLength={60}
            {...register('title')}
          />
        </div>

        <div className="product-field">
          <label className="product-label" htmlFor="adText">
            Text <span className="product-optional">(optional)</span>
          </label>
          <textarea
            id="adText"
            className="product-textarea"
            placeholder="One short line for the banner."
            rows={2}
            maxLength={200}
            {...register('text')}
          />
        </div>

        <Controller
          control={control}
          name="imageUrl"
          render={({ field }) => (
            <ImagePicker
              label="Banner image (optional)"
              value={field.value}
              onChange={field.onChange}
              wide
              hint="Wide images look best, for example 1600 × 400."
            />
          )}
        />

        <div className="product-row">
          <div className="product-field">
            <label className="product-label" htmlFor="adLinkUrl">
              Button link <span className="product-optional">(optional)</span>
            </label>
            <input
              id="adLinkUrl"
              className="product-input"
              type="text"
              placeholder="https://example.com or /store/your-store#products"
              {...register('linkUrl')}
            />
          </div>

          <div className="product-field">
            <label className="product-label" htmlFor="adLinkLabel">
              Button text
            </label>
            <input
              id="adLinkLabel"
              className="product-input"
              type="text"
              placeholder="Shop now"
              maxLength={30}
              {...register('linkLabel')}
            />
          </div>
        </div>

        <div className="product-row">
          <div className="product-field">
            <label className="product-label" htmlFor="adPosition">
              Display order
            </label>
            <input
              id="adPosition"
              className="product-input"
              type="number"
              min="0"
              max="99"
              step="1"
              {...register('position')}
            />
            <p className="product-hint">Lower numbers show first.</p>
          </div>
        </div>

        <label className="product-check">
          <input type="checkbox" {...register('isActive')} />
          <span>Show this advertisement on the home page</span>
        </label>

        <div className="product-actions">
          <button className="product-save" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : editing ? 'Save changes' : 'Add advertisement'}
          </button>
          <Link className="dash-button" href="/dashboard/ads">
            Cancel
          </Link>
        </div>
      </form>

      <AdPreview
        title={title}
        text={text}
        imageUrl={imageUrl}
        linkLabel={linkLabel}
      />
    </div>
  )
}
