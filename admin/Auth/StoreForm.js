'use client'

import { useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { createStore } from '../../backend/store/create-store'
import { makeSlug } from '../../backend/store/slug'
import { storeSchema } from '../../backend/store/store-input'
import LogoEditor from './LogoEditor'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { onInvalid } from '../../shared/Validation/validation'

// All logo fields start in one object.
const logoDefaults = {
  logoType: 'TEXT',
  logoText: '',
  logoFont: 'system',
  logoColor: '#ffffff',
  logoBackground: '#0d4a43',
  logoShape: 'rounded',
  logoImageUrl: '',
}

export default function StoreForm() {
  const router = useRouter()
  const lock = useFormLock()
  const slugEdited = useRef(false)

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(storeSchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      logo: logoDefaults,
    },
  })

  const storeName = watch('name')

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const result = await createStore({
      name: values.name,
      slug: values.slug,
      description: values.description,
      logo: values.logo,
    })

    if (!result.ok) {
      lock.release()
      toast.error(result.error)
      return
    }

    toast.success('Store created.')
    // The new store opens in the admin panel.
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="store-form-card">
      <h1 className="store-form-title">Create your store</h1>
      <p className="store-form-subtitle">
        These details show on your store address and storefront. You can also
        shop on any store with this same account.
      </p>

      <form noValidate onSubmit={handleSubmit(onSubmit, onInvalid)}>
        <div className="store-form-field">
          <label className="store-form-label" htmlFor="storeName">
            Store name
          </label>
          <input
            id="storeName"
            className="store-form-input"
            type="text"
            placeholder="Enter your store name"
            maxLength={60}
            {...register('name', {
              onChange: (event) => {
                // Keep the address in sync with the name, until the user edits it.
                if (!slugEdited.current) {
                  setValue('slug', makeSlug(event.target.value), {
                    shouldValidate: true,
                  })
                }
              },
            })}
          />
        </div>

        <div className="store-form-field">
          <label className="store-form-label" htmlFor="storeSlug">
            Store address
          </label>
          <div className="store-form-slug">
            <input
              id="storeSlug"
              className="store-form-input"
              type="text"
              placeholder="my-store"
              maxLength={40}
              {...register('slug', {
                onChange: (event) => {
                  slugEdited.current = true
                  setValue('slug', makeSlug(event.target.value), {
                    shouldValidate: true,
                  })
                },
              })}
            />
            <span className="store-form-domain">
              .{process.env.NEXT_PUBLIC_ROOT_DOMAIN}
            </span>
          </div>
          <p className="store-form-hint">
            Lowercase letters, numbers and hyphens only.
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
            placeholder="What do you sell? Keep it short."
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
          {isSubmitting ? 'Creating...' : 'Create store'}
        </button>
      </form>
    </div>
  )
}
