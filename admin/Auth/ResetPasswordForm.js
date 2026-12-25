'use client'

import { useEffect, useRef, useState } from 'react'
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
  strongPassword,
} from '../../shared/Validation/validation'

// New password must be typed twice.
const schema = z
  .object({
    password: strongPassword(),
    confirmPassword: z.string().min(1, 'Please type the password again.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'The two passwords do not match.',
    path: ['confirmPassword'],
  })

export default function ResetPasswordForm() {
  const supabase = createClient()
  const lock = useFormLock()
  const started = useRef(false)

  const [checking, setChecking] = useState(true)
  const [ready, setReady] = useState(false)

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  // The email link opens this page with a one-time code (?code=...).
  // Exchange it for a short session, so Supabase accepts the new password.
  useEffect(() => {
    if (started.current) return
    started.current = true

    let active = true

    async function connect() {
      const query = new URLSearchParams(window.location.search)
      const hash = new URLSearchParams(window.location.hash.slice(1))
      const code = query.get('code')
      const linkError = query.get('error_description') || hash.get('error_description')

      if (linkError) {
        if (active) {
          toast.error(linkError)
          setChecking(false)
        }
        return
      }

      if (code) {
        const { error: codeError } = await supabase.auth.exchangeCodeForSession(code)
        if (codeError) {
          if (active) {
            toast.error('This reset link is invalid or expired.')
            setChecking(false)
          }
          return
        }
      }

      const { data } = await supabase.auth.getSession()
      if (!active) return

      setReady(Boolean(data.session))
      if (!data.session) {
        toast.error('Open the reset link from your email first.')
      }
      setChecking(false)
    }

    connect()

    return () => {
      active = false
    }
  }, [supabase])

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const { error: updateError } = await supabase.auth.updateUser({
      password: values.password,
    })

    if (updateError) {
      lock.release()
      toast.error(updateError.message)
      return
    }

    toast.success('Password updated.')
    // The recovery session is active, so the home page opens logged in.
    window.location.assign('/')
  }

  if (checking) {
    return (
      <div className="auth-card">
        <h1 className="auth-title">Reset password</h1>
        <p className="auth-subtitle">Checking your reset link...</p>
      </div>
    )
  }

  if (!ready) {
    return (
      <div className="auth-card">
        <h1 className="auth-title">Link needed</h1>
        <p className="auth-subtitle">
          This page works only from the reset link in your email.{' '}
          <Link href="/forgot-password">Send a new link</Link>
        </p>
      </div>
    )
  }

  return (
    <div className="auth-card">
      <h1 className="auth-title">New password</h1>
      <p className="auth-subtitle">Pick a password you have not used here.</p>

      <form noValidate onSubmit={handleSubmit(onSubmit, onInvalid)}>
        <div className="auth-field">
          <label className="auth-label" htmlFor="password">
            New password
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
                autoComplete="new-password"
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
                autoComplete="new-password"
              />
            )}
          />
          {errors.confirmPassword ? (
            <p className="field-error">{errors.confirmPassword.message}</p>
          ) : null}
        </div>

        <button className="auth-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait...' : 'Save new password'}
        </button>
      </form>

      <p className="auth-footer">
        Go back to <Link href="/login">Login</Link>
      </p>
    </div>
  )
}
