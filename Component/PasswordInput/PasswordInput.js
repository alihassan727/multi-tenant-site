'use client'

import { useState } from 'react'

// Password field with a Show / Hide button.
// The "type" changes between password and text to show the value.
export default function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  className = '',
  autoComplete = 'new-password',
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="password-wrap">
      <input
        id={id}
        className={`password-input ${className}`}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
      />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  )
}
