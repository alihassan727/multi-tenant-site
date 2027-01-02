'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createCustomerClient } from '../../backend/supabase/customer-client'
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
  const supabase = createCustomerClient()
  const lock = useFormLock()
  const resendLock = useFormLock()
  const [resending, setResending] = useState(false)
  // Start at 60 so the user waits before sending another code.
  const [cooldown, setCooldown] = useState(60)
  const base = `/store/${storeSlug}`

  // Wait 60 seconds between resends, so Supabase rate limits are not hit.
  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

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

    // Customer cookie only: a main-site admin login stays untouched.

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
    if (cooldown > 0 || resending) return
    if (!resendLock.tryLock()) return

    setResending(true)

    const { error: resendError } = await supabase.auth.resend({
      type: 'signup',
      email,
    })

    setResending(false)
    resendLock.release()

    if (resendError) {
      toast.error(resendError.message)
      return
    }

    setCooldown(60)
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
        <button
          className="cverify-link"
          type="button"
          onClick={handleResend}
          disabled={resending || cooldown > 0}
        >
          {resending ? 'Sending...' : 'Send a new code'}
        </button>
      </p>

      <p className="cverify-timer">
        {cooldown > 0
          ? `You can send a new code in ${cooldown}s.`
          : 'You can send a new code now.'}
      </p>
    </div>
  )
}
