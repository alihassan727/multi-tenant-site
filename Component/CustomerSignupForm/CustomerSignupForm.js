'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '../../backend/supabase/client'
import PasswordInput from '../PasswordInput/PasswordInput'

export default function CustomerSignupForm({ storeSlug }) {
  const router = useRouter()
  const supabase = createClient()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const base = `/store/${storeSlug}`

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!fullName.trim()) {
      setError('Please enter your name.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() },
      },
    })

    setLoading(false)

    if (signUpError) {
      setError(signUpError.message)
      return
    }

    if (data.session) {
      router.push(`${base}/account`)
      return
    }

    router.push(
      `${base}/verify-otp?email=${encodeURIComponent(
        email.trim()
      )}&name=${encodeURIComponent(fullName.trim())}`
    )
  }

  return (
    <div className="csignup-card">
      <h1 className="csignup-title">Create account</h1>
      <p className="csignup-subtitle">Sign up, then verify your email.</p>

      <form onSubmit={handleSubmit}>
        <div className="csignup-field">
          <label className="csignup-label" htmlFor="cname">
            Full name
          </label>
          <input
            id="cname"
            className="csignup-input"
            type="text"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Type your full name"
            autoComplete="name"
            required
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
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </div>

        <div className="csignup-field">
          <label className="csignup-label" htmlFor="cpassword">
            Password
          </label>
          <PasswordInput
            id="cpassword"
            className="csignup-input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 6 characters"
          />
        </div>

        {error ? <p className="csignup-error">{error}</p> : null}

        <button className="csignup-button" type="submit" disabled={loading}>
          {loading ? 'Please wait...' : 'Sign up'}
        </button>
      </form>

      <p className="csignup-footer">
        Already have an account? <Link href={`${base}/login`}>Login</Link>
      </p>
    </div>
  )
}