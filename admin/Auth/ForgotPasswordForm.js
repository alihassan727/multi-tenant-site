'use client'

import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createClient } from '../../backend/supabase/client'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { onInvalid, requiredEmail } from '../../shared/Validation/validation'

// Validation rules for the forgot password form.
const schema = z.object({
  email: requiredEmail(),
})

export default function ForgotPasswordForm() {
  const supabase = createClient()
  const lock = useFormLock()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  })

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    // Supabase sends an email with a one-time link to /reset-password.
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      values.email.trim(),
      {
        redirectTo: `${window.location.origin}/reset-password`,
      }
    )

    // Release the lock so the user can try again with another email.
    lock.release()

    if (resetError) {
      toast.error(resetError.message)
      return
    }

    toast.success('If this email has an account, a reset link was sent.')
  }

  return (
    <div className="auth-card">
      <h1 className="auth-title">Forgot password</h1>
      <p className="auth-subtitle">
        Type your email. We send a link to set a new password.
      </p>

      <form noValidate onSubmit={handleSubmit(onSubmit, onInvalid)}>
        <div className="auth-field">
          <label className="auth-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            className="auth-input"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            {...register('email')}
          />
          {errors.email ? (
            <p className="field-error">{errors.email.message}</p>
          ) : null}
        </div>

        <button className="auth-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait...' : 'Send reset link'}
        </button>
      </form>

      <p className="auth-footer">
        Remembered it? <Link href="/login">Back to login</Link>
      </p>
    </div>
  )
}
