'use client'

import Link from 'next/link'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createClient } from '../../backend/supabase/client'
import PasswordInput from '../../shared/PasswordInput/PasswordInput'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import {
  onInvalid,
  requiredEmail,
  strongPassword,
} from '../../shared/Validation/validation'

// Validation rules for the signup form.
const schema = z
  .object({
    fullName: z.string().trim().min(1, 'Please enter your name.'),
    email: requiredEmail(),
    password: strongPassword(),
    confirmPassword: z.string().min(1, 'Please type your password again.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'The two passwords do not match.',
    path: ['confirmPassword'],
  })

export default function SignupForm() {
  const supabase = createClient()
  const lock = useFormLock()

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    // Step 1: create the account. Supabase sends the 6-digit code by email.
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: values.email.trim(),
      password: values.password,
      options: {
        data: { full_name: values.fullName.trim() }, // saved in user metadata
      },
    })

    if (signUpError) {
      lock.release()
      toast.error(signUpError.message)
      return
    }

    // Anti-enumeration mode returns a user with no identities when the email
    // already has an account. No code is sent, so do not go to verify-otp.
    if (
      data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      lock.release()
      toast.error('This email is already registered. Please login instead.')
      return
    }

    // If email confirmation is OFF in Supabase, the user is signed in already.
    if (data.session) {
      toast.success('Account created.')
      window.location.assign('/')
      return
    }

    // Step 2: send the user to the page where they type the email code.
    toast.success('Account created. Check your email for the code.')
    window.location.assign(
      `/verify-otp?email=${encodeURIComponent(values.email.trim())}`
    )
  }

  return (
    <div className="auth-card">
      <h1 className="auth-title">Create account</h1>
      <p className="auth-subtitle">Sign up, then verify your email.</p>

      <form noValidate onSubmit={handleSubmit(onSubmit, onInvalid)}>
        <div className="auth-field">
          <label className="auth-label" htmlFor="fullName">
            Full name
          </label>
          <input
            id="fullName"
            className="auth-input"
            type="text"
            placeholder="Type your full name"
            autoComplete="name"
            {...register('fullName')}
          />
          {errors.fullName ? (
            <p className="field-error">{errors.fullName.message}</p>
          ) : null}
        </div>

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
                placeholder="8+ characters, a letter and a number"
              />
            )}
          />
          {errors.password ? (
            <p className="field-error">{errors.password.message}</p>
          ) : null}
        </div>

        <div className="auth-field">
          <label className="auth-label" htmlFor="confirmPassword">
            Confirm password
          </label>
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field }) => (
              <PasswordInput
                id="confirmPassword"
                className="auth-input"
                value={field.value}
                onChange={field.onChange}
                placeholder="Type it again"
              />
            )}
          />
          {errors.confirmPassword ? (
            <p className="field-error">{errors.confirmPassword.message}</p>
          ) : null}
        </div>

        <button className="auth-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait...' : 'Sign up'}
        </button>
      </form>

      <p className="auth-footer">
        Already have an account? <Link href="/login">Login</Link>
      </p>
    </div>
  )
}
