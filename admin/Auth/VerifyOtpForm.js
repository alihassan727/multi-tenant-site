'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createClient } from '../../backend/supabase/client'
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

export default function VerifyOtpForm({ email }) {
  const supabase = createClient()
  const lock = useFormLock()
  const resendLock = useFormLock()
  const [resending, setResending] = useState(false)
  // Start at 60 so the user waits before sending another code.
  const [cooldown, setCooldown] = useState(60)

  // Wait 60 seconds between resends, so Supabase rate limits are not hit.
  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { code: '' },
  })

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const token = values.code.replace(/\D/g, '') // keep digits only

    // Check the code with Supabase. On success a login session is created.
    // Type 'email' accepts both signup and magic link codes (Supabase docs).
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

    toast.success('Email verified.')
    // Full page load, so the server sees the new login cookies at once.
    window.location.assign('/')
  }

  async function handleResend() {
    if (cooldown > 0 || resending) return
    if (!resendLock.tryLock()) return

    setResending(true)

    // resend needs type 'signup' for the signup confirmation email.
    // verifyOtp uses type 'email', which covers both, so the two match.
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
      <div className="auth-card">
        <h1 className="auth-title">Missing email</h1>
        <p className="auth-subtitle">
          Please sign up again. <Link href="/signup">Go to signup</Link>
        </p>
      </div>
    )
  }

  return (
    <div className="auth-card">
      <h1 className="auth-title">Verify your email</h1>
      <p className="auth-subtitle">
        We sent a code to <strong>{email}</strong>. Type it below.
      </p>

      <form noValidate onSubmit={handleSubmit(onSubmit, onInvalid)}>
        <div className="auth-field">
          <label className="auth-label" htmlFor="code">
            Code from email
          </label>
          <input
            id="code"
            className="auth-input is-code"
            type="text"
            inputMode="numeric"
            placeholder="123456"
            maxLength={10}
            autoComplete="one-time-code"
            {...register('code')}
          />
          {errors.code ? (
            <p className="field-error">{errors.code.message}</p>
          ) : null}
        </div>

        <button className="auth-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Checking...' : 'Verify code'}
        </button>
      </form>

      <p className="auth-footer">
        Did not get the email?{' '}
        <button
          className="auth-link"
          type="button"
          onClick={handleResend}
          disabled={resending || cooldown > 0}
        >
          {resending ? 'Sending...' : 'Send a new code'}
        </button>
      </p>

      <p className="auth-timer">
        {cooldown > 0
          ? `You can send a new code in ${cooldown}s.`
          : 'You can send a new code now.'}
      </p>
    </div>
  )
}
