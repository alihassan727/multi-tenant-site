'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '../../backend/supabase/client'

export default function VerifyOtpForm({ email }) {
  const router = useRouter()
  const supabase = createClient()

  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setInfo('')

    const token = code.replace(/\D/g, '') // keep digits only

    if (token.length < 6) {
      setError('Please enter the full code from your email.')
      return
    }

    setLoading(true)

    // Check the code with Supabase. On success a login session is created.
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    })

    setLoading(false)

    if (verifyError) {
      setError(verifyError.message)
      return
    }

    router.push('/')
  }

  async function handleResend() {
    setError('')
    setInfo('')

    // Send the same signup email again with a new code.
    const { error: resendError } = await supabase.auth.resend({
      type: 'signup',
      email,
    })

    if (resendError) {
      setError(resendError.message)
      return
    }

    setInfo('A new code was sent to your email.')
  }

  if (!email) {
    return (
      <div className="verify-card">
        <h1 className="verify-title">Missing email</h1>
        <p className="verify-subtitle">
          Please sign up again. <Link href="/signup">Go to signup</Link>
        </p>
      </div>
    )
  }

  return (
    <div className="verify-card">
      <h1 className="verify-title">Verify your email</h1>
      <p className="verify-subtitle">
        We sent a code to <strong>{email}</strong>. Type it below.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="verify-field">
          <label className="verify-label" htmlFor="code">
            Code from email
          </label>
          <input
            id="code"
            className="verify-input"
            type="text"
            inputMode="numeric"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="123456"
            maxLength={10}
            autoComplete="one-time-code"
            required
          />
        </div>

        {error ? <p className="verify-error">{error}</p> : null}
        {info ? <p className="verify-info">{info}</p> : null}

        <button className="verify-button" type="submit" disabled={loading}>
          {loading ? 'Checking...' : 'Verify code'}
        </button>
      </form>

      <p className="verify-footer">
        Did not get the email?{' '}
        <button className="verify-link" type="button" onClick={handleResend}>
          Send a new code
        </button>
      </p>
    </div>
  )
}
