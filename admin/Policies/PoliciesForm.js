'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { saveStorePolicies } from '../../backend/store/save-store-policies'
import {
  DEFAULT_REFUND_POLICY,
  DEFAULT_SHIPPING_POLICY,
} from '../../shared/Policies/policy-defaults'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'

const MAX = 20000

export default function PoliciesForm({ policies, storeSlug }) {
  const router = useRouter()
  const lock = useFormLock()

  const {
    register,
    handleSubmit,
    setValue,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      refundPolicy: policies.refundPolicy || '',
      shippingPolicy: policies.shippingPolicy || '',
      privacyPolicy: policies.privacyPolicy || '',
      termsPolicy: policies.termsPolicy || '',
    },
  })

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    for (const text of Object.values(values)) {
      if (String(text || '').trim().length > MAX) {
        lock.release()
        toast.error(`A policy must be ${MAX} characters or fewer.`)
        return
      }
    }

    const result = await saveStorePolicies(values)
    lock.release()
    if (!result || !result.ok) {
      toast.error((result && result.error) || 'Could not save policies.')
      return
    }

    toast.success('Policies saved.')
    router.refresh()
  }

  function useTemplate(field, text) {
    setValue(field, text, { shouldDirty: true })
  }

  return (
    <form
      noValidate
      className="store-form-card policies-form"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="policies-field">
        <div className="policies-head">
          <label className="store-form-label" htmlFor="refundPolicy">
            Refund &amp; Return Policy
          </label>
          <button
            type="button"
            className="policies-template"
            onClick={() => useTemplate('refundPolicy', DEFAULT_REFUND_POLICY)}
          >
            Use default template
          </button>
        </div>
        <textarea
          id="refundPolicy"
          className="store-form-textarea policies-textarea"
          rows={10}
          maxLength={MAX}
          {...register('refundPolicy')}
        />
        <p className="store-form-hint">
          If empty, the storefront shows the default refund template. Shown at{' '}
          /store/{storeSlug}/policies/refund
        </p>
      </div>

      <div className="policies-field">
        <div className="policies-head">
          <label className="store-form-label" htmlFor="shippingPolicy">
            Shipping &amp; Delivery Policy
          </label>
          <button
            type="button"
            className="policies-template"
            onClick={() => useTemplate('shippingPolicy', DEFAULT_SHIPPING_POLICY)}
          >
            Use default template
          </button>
        </div>
        <textarea
          id="shippingPolicy"
          className="store-form-textarea policies-textarea"
          rows={10}
          maxLength={MAX}
          {...register('shippingPolicy')}
        />
        <p className="store-form-hint">
          If empty, the storefront shows the default shipping template.
        </p>
      </div>

      <div className="policies-field">
        <label className="store-form-label" htmlFor="privacyPolicy">
          Privacy Policy
        </label>
        <textarea
          id="privacyPolicy"
          className="store-form-textarea policies-textarea"
          rows={8}
          maxLength={MAX}
          {...register('privacyPolicy')}
        />
        <p className="store-form-hint">
          If empty, your footer links to the platform Privacy page instead.
        </p>
      </div>

      <div className="policies-field">
        <label className="store-form-label" htmlFor="termsPolicy">
          Terms &amp; Conditions
        </label>
        <textarea
          id="termsPolicy"
          className="store-form-textarea policies-textarea"
          rows={8}
          maxLength={MAX}
          {...register('termsPolicy')}
        />
        <p className="store-form-hint">
          If empty, your footer links to the platform Terms page instead.
        </p>
      </div>

      <button className="store-form-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : 'Save policies'}
      </button>
    </form>
  )
}
