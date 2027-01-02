'use client'

import Link from 'next/link'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createCustomerClient } from '../../backend/supabase/customer-client'
import PasswordInput from '../../shared/PasswordInput/PasswordInput'
import { ensureCustomer } from '../../backend/customer/ensure-customer'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { onInvalid } from '../../shared/Validation/validation'

// Validation rules for the customer login form.
const schema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your email.')
    .regex(/^\S+@\S+\.\S+$/, 'Enter a valid email address.'),
  password: z.string().min(1, 'Please enter your password.'),
})

export default function CustomerLoginForm({ storeSlug, storeId }) {
  const supabase = createCustomerClient()
  const lock = useFormLock()
  const base = `/store/${storeSlug}`

  const {
    register,
    control,
    handleSubmit,
    formState: { isSubmitting },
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

    // Make sure a Customer row exists for this store.
    try {
      await ensureCustomer(storeId, '')
    } catch (e) {
      // Non-blocking: login still succeeds.
    }

    toast.success('Logged in.')
    // Full page load, so the server reads the new login cookies at once.
    window.location.assign(base)
  }

  return (
    <div className="clogin-card">
      <h1 className="clogin-title">Customer login</h1>
      <p className="clogin-subtitle">Sign in to shop at this store.</p>

      <form noValidate onSubmit={handleSubmit(onSubmit, onInvalid)}>
        <div className="clogin-field">
          <label className="clogin-label" htmlFor="cemail">
            Email
          </label>
          <input
            id="cemail"
            className="clogin-input"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            {...register('email')}
          />
        </div>

        <div className="clogin-field">
          <label className="clogin-label" htmlFor="cpassword">
            Password
          </label>
          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <PasswordInput
                id="cpassword"
                className="clogin-input"
                value={field.value}
                onChange={field.onChange}
                placeholder="Your password"
                autoComplete="current-password"
              />
            )}
          />
        </div>

        <button className="clogin-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait...' : 'Login'}
        </button>
      </form>

      <p className="clogin-footer">
        New here?{' '}
        <Link href={`${base}/signup`}>Create an account</Link>
      </p>
    </div>
  )
}
