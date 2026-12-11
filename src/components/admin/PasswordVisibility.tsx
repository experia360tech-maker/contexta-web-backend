'use client'

import { useState } from 'react'

export default function PasswordVisibility({ input }: { input: HTMLInputElement }) {
  const [visible, setVisible] = useState(false)
  const label = input.getAttribute('aria-label')?.toLowerCase() ?? 'password'

  return (
    <button
      aria-label={`${visible ? 'Hide' : 'Show'} ${label}`}
      aria-pressed={visible}
      className="user-password-visibility"
      onClick={() => {
        input.type = visible ? 'password' : 'text'
        setVisible(!visible)
      }}
      type="button"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      >
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
        <circle cx="12" cy="12" r="2.5" />
        {visible && <path d="m4 4 16 16" />}
      </svg>
    </button>
  )
}
