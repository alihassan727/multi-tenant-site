'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '../../backend/supabase/client'
import PasswordInput from '../PasswordInput/PasswordInput'

export default function LoginForm() {
  const router = useRouter()
  const supabase = createClient()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    setLoading(false)

    if (signInError) {
      setError(signInError.message)
      return
    }

    router.push('/')
  }

  return (
    <div className="login-card">
      <h1 className="login-title">Login</h1>
      <p className="login-subtitle">Sign in to your account.</p>

      <form onSubmit={handleSubmit}>
        <div className="login-field">
          <label className="login-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            className="login-input"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </div>

        <div className="login-field">
          <label className="login-label" htmlFor="password">
            Password
          </label>
          <PasswordInput
            id="password"
            className="login-input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Your password"
            autoComplete="current-password"
          />
        </div>

        {error ? <p className="login-error">{error}</p> : null}

        <button className="login-button" type="submit" disabled={loading}>
          {loading ? 'Please wait...' : 'Login'}
        </button>
      </form>

      <p className="login-footer">
        No account yet? <Link href="/signup">Sign up</Link>
      </p>
    </div>
  )
}
