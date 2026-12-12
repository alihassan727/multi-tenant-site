'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '../../backend/supabase/client'
import PasswordInput from '../PasswordInput/PasswordInput'
import { ensureCustomer } from '../../backend/customer/ensure-customer'

export default function CustomerLoginForm({ storeSlug, storeId }) {
  const router = useRouter()
  const supabase = createClient()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const base = `/store/${storeSlug}`

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (signInError) {
      setLoading(false)
      setError(signInError.message)
      return
    }

    // Make sure a Customer row exists for this store.
    try {
      await ensureCustomer(storeId, '', email.trim())
    } catch (e) {
      // Non-blocking: login still succeeds.
    }

    setLoading(false)
    router.push(base)
    router.refresh()
  }

  return (
    <div className="clogin-card">
      <h1 className="clogin-title">Customer login</h1>
      <p className="clogin-subtitle">Sign in to shop at this store.</p>

      <form onSubmit={handleSubmit}>
        <div className="clogin-field">
          <label className="clogin-label" htmlFor="cemail">
            Email
          </label>
          <input
            id="cemail"
            className="clogin-input"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </div>

        <div className="clogin-field">
          <label className="clogin-label" htmlFor="cpassword">
            Password
          </label>
          <PasswordInput
            id="cpassword"
            className="clogin-input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Your password"
            autoComplete="current-password"
          />
        </div>

        {error ? <p className="clogin-error">{error}</p> : null}

        <button className="clogin-button" type="submit" disabled={loading}>
          {loading ? 'Please wait...' : 'Login'}
        </button>
      </form>

      <p className="clogin-footer">
        New here?{' '}
        <Link href={`${base}/signup`}>Create an account</Link>
      </p>
    </div>
  )
}