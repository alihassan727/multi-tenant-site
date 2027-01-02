'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { savePaymentSettings } from '../../backend/payment/save-payment-settings'
import { testSafepayConnection } from '../../backend/payment/test-safepay-connection'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'

// Copy text to the clipboard. Works on plain HTTP too (fallback path).
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fall through to the old method
  }

  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  } catch {
    return false
  }
}

export default function PaymentsForm({ settings, webhookUrl }) {
  const router = useRouter()
  const lock = useFormLock()

  const [safepayEnabled, setSafepayEnabled] = useState(settings.safepayEnabled)
  const [safepayMode, setSafepayMode] = useState(settings.safepayMode)
  const [publicKey, setPublicKey] = useState(settings.safepayPublicKey || '')
  const [secretKey, setSecretKey] = useState('')
  const [webhookSecret, setWebhookSecret] = useState('')
  const [codEnabled, setCodEnabled] = useState(settings.codEnabled)

  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)

  async function onSave(event) {
    event.preventDefault()
    if (!lock.tryLock()) return

    setSaving(true)
    const result = await savePaymentSettings({
      safepayEnabled,
      safepayMode,
      safepayPublicKey: publicKey,
      safepaySecretKey: secretKey,
      safepayWebhookSecret: webhookSecret,
      codEnabled,
    })
    setSaving(false)
    lock.release()

    if (!result || !result.ok) {
      toast.error((result && result.error) || 'Could not save the payment settings.')
      return
    }

    // Typed keys are cleared; the saved masks come back after refresh.
    setSecretKey('')
    setWebhookSecret('')
    toast.success('Payment settings saved.')
    router.refresh()
  }

  async function onTest() {
    if (testing) return
    setTesting(true)
    const result = await testSafepayConnection({
      safepayMode,
      safepaySecretKey: secretKey,
    })
    setTesting(false)

    if (!result || !result.ok) {
      toast.error((result && result.error) || 'Could not verify the secret key.')
      return
    }
    toast.success('The secret key works with Safepay.')
  }

  async function onCopyWebhook() {
    const ok = await copyText(webhookUrl)
    if (ok) toast.success('Webhook URL copied.')
    else toast.error('Could not copy. Select the URL and copy it manually.')
  }

  const canTest = Boolean(secretKey) || settings.hasSecretKey

  return (
    <form noValidate className="store-form-card" onSubmit={onSave}>
      <div className="payments-section">
        <h2 className="payments-section-title">Safepay (online payments)</h2>

        <label className="payments-check">
          <input
            type="checkbox"
            checked={safepayEnabled}
            onChange={(event) => setSafepayEnabled(event.target.checked)}
          />
          <span>
            <strong>Enable Safepay</strong>
            <small>Show Safepay as a payment option at checkout.</small>
          </span>
        </label>

        <div className="store-form-field">
          <label className="store-form-label" htmlFor="safepayMode">
            Mode
          </label>
          <select
            id="safepayMode"
            className="store-form-input"
            value={safepayMode}
            onChange={(event) => setSafepayMode(event.target.value)}
          >
            <option value="SANDBOX">Sandbox (test)</option>
            <option value="PRODUCTION">Live (real money)</option>
          </select>
          <p className="store-form-hint">
            Use Sandbox keys with Sandbox mode, and Live keys with Live mode.
          </p>
        </div>

        <div className="store-form-field">
          <label className="store-form-label" htmlFor="safepayPublicKey">
            Public key
          </label>
          <input
            id="safepayPublicKey"
            className="store-form-input"
            type="text"
            autoComplete="off"
            value={publicKey}
            onChange={(event) => setPublicKey(event.target.value)}
          />
        </div>

        <div className="store-form-field">
          <label className="store-form-label" htmlFor="safepaySecretKey">
            Secret key
          </label>
          <input
            id="safepaySecretKey"
            className="store-form-input"
            type="password"
            autoComplete="new-password"
            placeholder={
              settings.hasSecretKey
                ? `Saved (${settings.secretKeyMask}). Leave empty to keep it.`
                : 'Enter the secret key'
            }
            value={secretKey}
            onChange={(event) => setSecretKey(event.target.value)}
          />
          <p className="payments-status">
            {settings.hasSecretKey
              ? `Configured (${settings.secretKeyMask})`
              : 'Not configured'}
          </p>
        </div>

        <div className="store-form-field">
          <label className="store-form-label" htmlFor="safepayWebhookSecret">
            Webhook secret
          </label>
          <input
            id="safepayWebhookSecret"
            className="store-form-input"
            type="password"
            autoComplete="new-password"
            placeholder={
              settings.hasWebhookSecret
                ? `Saved (${settings.webhookSecretMask}). Leave empty to keep it.`
                : 'Enter the webhook shared secret'
            }
            value={webhookSecret}
            onChange={(event) => setWebhookSecret(event.target.value)}
          />
          <p className="payments-status">
            {settings.hasWebhookSecret
              ? `Configured (${settings.webhookSecretMask})`
              : 'Not configured'}
          </p>
          <p className="store-form-hint">
            Find it in the Safepay dashboard under Developers → Endpoints
            (View shared secret).
          </p>
        </div>

        <div className="store-form-field">
          <label className="store-form-label" htmlFor="safepayWebhookUrl">
            Your webhook URL
          </label>
          <div className="payments-webhook">
            <input
              id="safepayWebhookUrl"
              className="store-form-input"
              type="text"
              readOnly
              value={webhookUrl}
            />
            <button
              type="button"
              className="payments-copy"
              onClick={onCopyWebhook}
            >
              Copy
            </button>
          </div>
          <p className="store-form-hint">
            Paste this URL as an endpoint in your Safepay dashboard and select
            the payment events.
          </p>
        </div>

        <div className="payments-actions">
          <button
            type="button"
            className="payments-test"
            onClick={onTest}
            disabled={testing || saving || !canTest}
          >
            {testing ? 'Testing...' : 'Test connection'}
          </button>
          <button
            className="store-form-button payments-save"
            type="submit"
            disabled={saving || testing}
          >
            {saving ? 'Saving...' : 'Save payment settings'}
          </button>
        </div>
        <p className="payments-note">
          Test connection only checks the secret key. The public key and webhook
          secret are checked when a real checkout and webhook run.
        </p>
      </div>

      <div className="payments-section">
        <h2 className="payments-section-title">Cash on delivery</h2>
        <label className="payments-check">
          <input
            type="checkbox"
            checked={codEnabled}
            onChange={(event) => setCodEnabled(event.target.checked)}
          />
          <span>
            <strong>Enable cash on delivery</strong>
            <small>Customers can pay when the order arrives.</small>
          </span>
        </label>
      </div>
    </form>
  )
}
