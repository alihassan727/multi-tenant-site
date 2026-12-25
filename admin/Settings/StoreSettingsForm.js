'use client'

import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { updateStore } from '../../backend/store/update-store'
import LogoEditor from '../Auth/LogoEditor'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { onInvalid } from '../../shared/Validation/validation'

// Validation rules for the store details form.
const schema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Store name is too short.')
      .max(60, 'Store name must be 60 characters or fewer.'),
    description: z
      .string()
      .trim()
      .max(300, 'Description must be 300 characters or fewer.'),
    logo: z.object({
      logoType: z.enum(['TEXT', 'IMAGE']),
      logoText: z.string().trim().max(20, 'Logo text must be 20 characters or fewer.'),
      logoFont: z.string(),
      logoColor: z.string(),
      logoBackground: z.string(),
      logoShape: z.string(),
      logoImageUrl: z.string().trim(),
    }),
  })
  .superRefine((data, ctx) => {
    if (
      data.logo.logoType === 'IMAGE' &&
      !/^https?:\/\/.+/i.test(data.logo.logoImageUrl)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['logo', 'logoImageUrl'],
        message: 'Please enter a valid image URL (it starts with http).',
      })
    }
  })

// Store details form. The slug is shown but not editable yet.
export default function StoreSettingsForm({ store }) {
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
      name: store.name,
      description: store.description || '',
      logo: {
        logoType: store.logoType,
        logoText: store.logoText || '',
        logoFont: store.logoFont || 'system',
        logoColor: store.logoColor || '#ffffff',
        logoBackground: store.logoBackground || '#0d4a43',
        logoShape: store.logoShape || 'rounded',
        logoImageUrl: store.logoImageUrl || '',
      },
    },
  })

  const storeName = watch('name')

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const logo = values.logo
    const result = await updateStore({
      name: values.name,
      description: values.description,
      ...logo,
      logoText: logo.logoText || values.name,
    })

    if (!result.ok) {
      lock.release()
      toast.error(result.error)
      return
    }

    lock.release()
    toast.success('Saved. Your storefront shows the new details.')
    router.refresh()
  }

  return (
    <div className="settings-panel">
      <form noValidate className="store-form-card" onSubmit={handleSubmit(onSubmit, onInvalid)}>
        <div className="store-form-field">
          <label className="store-form-label" htmlFor="storeName">
            Store name
          </label>
          <input
            id="storeName"
            className="store-form-input"
            type="text"
            maxLength={60}
            {...register('name')}
          />
        </div>

        <div className="store-form-field">
          <span className="store-form-label">Store address</span>
          <div className="settings-address">{store.slug}</div>
          <p className="store-form-hint">
            The address cannot change yet. Old links would stop working.
          </p>
        </div>

        <div className="store-form-field">
          <label className="store-form-label" htmlFor="storeDescription">
            About your store{' '}
            <span className="store-form-optional">(optional)</span>
          </label>
          <textarea
            id="storeDescription"
            className="store-form-textarea"
            rows={3}
            maxLength={300}
            {...register('description')}
          />
        </div>

        <Controller
          control={control}
          name="logo"
          render={({ field }) => (
            <LogoEditor
              value={field.value}
              storeName={storeName}
              onChange={field.onChange}
            />
          )}
        />

        <button className="store-form-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </div>
  )
}
