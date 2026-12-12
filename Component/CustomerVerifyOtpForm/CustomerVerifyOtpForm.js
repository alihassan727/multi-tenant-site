'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '../../backend/supabase/client'
import { ensureCustomer } from '../../backend/customer/ensure-customer'

export default function CustomerVerifyOtpForm({ storeSlug, storeId, email, name }) {
  const router = useRouter()
  const supabase = createClient()

  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)

  const base = `/store/${storeSlug}`

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setInfo('')

    const token = code.replace(/\D/g, '')

    if (token.length < 6) {
      setError('Please enter the full code from your email.')
      return
    }

    setLoading(true)

    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    })

    if (verifyError) {
      setLoading(false)
      setError(verifyError.message)
      return
    }

    try {
      await ensureCustomer(storeId, name, email)
    } catch (e) {
      // Non-blocking.
    }

    setLoading(false)
    router.push(`${base}/account`)
    router.refresh()
  }

  async function handleResend() {
    setError('')
    setInfo('')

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
      <div className="cverify-card">
        <h1 className="cverify-title">Missing email</h1>
        <p className="cverify-subtitle">
          Please sign up again. <Link href={`${base}/signup`}>Go to signup</Link>
        </p>
      </div>
    )
  }

  return (
    <div className="cverify-card">
      <h1 className="cverify-title">Verify your email</h1>
      <p className="cverify-subtitle">
        We sent a code to <strong>{email}</strong>. Type it below.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="cverify-field">
          <label className="cverify-label" htmlFor="ccode">
            Code from email
          </label>
          <input
            id="ccode"
            className="cverify-input"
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

        {error ? <p className="cverify-error">{error}</p> : null}
        {info ? <p className="cverify-info">{info}</p> : null}

        <button className="cverify-button" type="submit" disabled={loading}>
          {loading ? 'Checking...' : 'Verify code'}
        </button>
      </form>

      <p className="cverify-footer">
        Did not get the email?{' '}
        <button className="cverify-link" type="button" onClick={handleResend}>
          Send a new code
        </button>
      </p>
    </div>
  )
}