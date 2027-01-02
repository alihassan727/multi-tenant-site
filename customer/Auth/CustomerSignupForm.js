'use client'

import Link from 'next/link'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createCustomerClient } from '../../backend/supabase/customer-client'
import PasswordInput from '../../shared/PasswordInput/PasswordInput'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { onInvalid } from '../../shared/Validation/validation'

// Validation rules for the customer signup form.
const schema = z.object({
  fullName: z.string().trim().min(1, 'Please enter your name.'),
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your email.')
    .regex(/^\S+@\S+\.\S+$/, 'Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
})

export default function CustomerSignupForm({ storeSlug }) {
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
    defaultValues: { fullName: '', email: '', password: '' },
  })

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: values.email.trim(),
      password: values.password,
      options: {
        data: { full_name: values.fullName.trim() },
      },
    })

    if (signUpError) {
      lock.release()
      toast.error(signUpError.message)
      return
    }

    if (data.session) {
      toast.success('Account created.')
      window.location.assign(`${base}/account`)
      return
    }

    toast.success('Account created. Check your email for the code.')
    window.location.assign(
      `${base}/verify-otp?email=${encodeURIComponent(
        values.email.trim()
      )}&name=${encodeURIComponent(values.fullName.trim())}`
    )
  }

  return (
    <div className="csignup-card">
      <h1 className="csignup-title">Create account</h1>
      <p className="csignup-subtitle">Sign up, then verify your email.</p>

      <form noValidate onSubmit={handleSubmit(onSubmit, onInvalid)}>
        <div className="csignup-field">
          <label className="csignup-label" htmlFor="cname">
            Full name
          </label>
          <input
            id="cname"
            className="csignup-input"
            type="text"
            placeholder="Type your full name"
            autoComplete="name"
            {...register('fullName')}
          />
        </div>

        <div className="csignup-field">
          <label className="csignup-label" htmlFor="cemail">
            Email
          </label>
          <input
            id="cemail"
            className="csignup-input"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            {...register('email')}
          />
        </div>

        <div className="csignup-field">
          <label className="csignup-label" htmlFor="cpassword">
            Password
          </label>
          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <PasswordInput
                id="cpassword"
                className="csignup-input"
                value={field.value}
                onChange={field.onChange}
                placeholder="At least 6 characters"
              />
            )}
          />
        </div>

        <button className="csignup-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait...' : 'Sign up'}
        </button>
      </form>

      <p className="csignup-footer">
        Already have an account? <Link href={`${base}/login`}>Login</Link>
      </p>
    </div>
  )
}
