'use client'

import Link from 'next/link'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createClient } from '../../backend/supabase/client'
import PasswordInput from '../../shared/PasswordInput/PasswordInput'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { onInvalid, requiredEmail } from '../../shared/Validation/validation'

// Validation rules for the login form.
const schema = z.object({
  email: requiredEmail(),
  password: z.string().min(1, 'Please enter your password.'),
})

export default function LoginForm() {
  const supabase = createClient()
  const lock = useFormLock()

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  })

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: values.email.trim(),
      password: values.password,
    })

    if (signInError) {
      lock.release()
      toast.error(signInError.message)
      return
    }

    toast.success('Logged in.')
    // Full page load, so the server reads the new login cookies at once.
    window.location.assign('/')
  }

  return (
    <div className="auth-card">
      <h1 className="auth-title">Login</h1>
      <p className="auth-subtitle">Sign in to your account.</p>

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

        <div className="auth-field">
          <label className="auth-label" htmlFor="password">
            Password
          </label>
          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <PasswordInput
                id="password"
                className="auth-input"
                value={field.value}
                onChange={field.onChange}
                placeholder="Your password"
                autoComplete="current-password"
              />
            )}
          />
          {errors.password ? (
            <p className="field-error">{errors.password.message}</p>
          ) : null}
        </div>

        <p className="auth-forgot">
          <Link href="/forgot-password">Forgot password?</Link>
        </p>

        <button className="auth-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait...' : 'Login'}
        </button>
      </form>

      <p className="auth-footer">
        No account yet? <Link href="/signup">Sign up</Link>
      </p>
    </div>
  )
}
