'use client'

import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createClient } from '../../backend/supabase/client'
import { ensureCustomer } from '../../backend/customer/ensure-customer'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { onInvalid } from '../../shared/Validation/validation'

// The code must hold at least 6 digits (spaces and dashes are ignored).
const schema = z.object({
  code: z
    .string()
    .refine(
      (value) => value.replace(/\D/g, '').length >= 6,
      'Please enter the full code from your email.'
    ),
})

export default function CustomerVerifyOtpForm({ storeSlug, storeId, email, name }) {
  const supabase = createClient()
  const lock = useFormLock()
  const base = `/store/${storeSlug}`

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { code: '' },
  })

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const token = values.code.replace(/\D/g, '')

    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    })

    if (verifyError) {
      lock.release()
      toast.error(verifyError.message)
      return
    }

    try {
      await ensureCustomer(storeId, name)
    } catch (e) {
      // Non-blocking.
    }

    toast.success('Email verified.')
    // Full page load, so the server reads the new login cookies at once.
    window.location.assign(`${base}/account`)
  }

  async function handleResend() {
    const { error: resendError } = await supabase.auth.resend({
      type: 'signup',
      email,
    })

    if (resendError) {
      toast.error(resendError.message)
      return
    }

    toast.success('A new code was sent to your email.')
  }

  if (!email) {
    return (
      <div className="cverify-card">
        <h1 className="cverify-title">Missing email</h1>
        <p className="cverify-subtitle">
          Please sign up again. <Link href={`${base}/signup`}>Go to signup</Link>
        </p>
      </div>
    )
  }

  return (
    <div className="cverify-card">
      <h1 className="cverify-title">Verify your email</h1>
      <p className="cverify-subtitle">
        We sent a code to <strong>{email}</strong>. Type it below.
      </p>

      <form noValidate onSubmit={handleSubmit(onSubmit, onInvalid)}>
        <div className="cverify-field">
          <label className="cverify-label" htmlFor="ccode">
            Code from email
          </label>
          <input
            id="ccode"
            className="cverify-input"
            type="text"
            inputMode="numeric"
            placeholder="123456"
            maxLength={10}
            autoComplete="one-time-code"
            {...register('code')}
          />
        </div>

        <button className="cverify-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Checking...' : 'Verify code'}
        </button>
      </form>

      <p className="cverify-footer">
        Did not get the email?{' '}
        <button className="cverify-link" type="button" onClick={handleResend}>
          Send a new code
        </button>
      </p>
    </div>
  )
}
