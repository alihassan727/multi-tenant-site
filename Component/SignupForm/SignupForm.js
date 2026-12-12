'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '../../backend/supabase/client'
import PasswordInput from '../PasswordInput/PasswordInput'

export default function SignupForm() {
  const router = useRouter()
  const supabase = createClient()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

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

    // Step 1: create the account. Supabase sends the 6-digit code by email.
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() }, // saved in user metadata
      },
    })

    setLoading(false)

    if (signUpError) {
      setError(signUpError.message)
      return
    }

    // If email confirmation is OFF in Supabase, the user is signed in already.
    if (data.session) {
      router.push('/')
      return
    }

    // Step 2: send the user to the page where they type the email code.
    router.push(`/verify-otp?email=${encodeURIComponent(email.trim())}`)
  }

  return (
    <div className="signup-card">
      <h1 className="signup-title">Create account</h1>
      <p className="signup-subtitle">Sign up, then verify your email.</p>

      <form onSubmit={handleSubmit}>
        <div className="signup-field">
          <label className="signup-label" htmlFor="fullName">
            Full name
          </label>
          <input
            id="fullName"
            className="signup-input"
            type="text"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Type your full name"
            autoComplete="name"
            required
          />
        </div>

        <div className="signup-field">
          <label className="signup-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            className="signup-input"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </div>

        <div className="signup-field">
          <label className="signup-label" htmlFor="password">
            Password
          </label>
          <PasswordInput
            id="password"
            className="signup-input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 6 characters"
          />
        </div>

        {error ? <p className="signup-error">{error}</p> : null}

        <button className="signup-button" type="submit" disabled={loading}>
          {loading ? 'Please wait...' : 'Sign up'}
        </button>
      </form>

      <p className="signup-footer">
        Already have an account? <Link href="/login">Login</Link>
      </p>
    </div>
  )
}
