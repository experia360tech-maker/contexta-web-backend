'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import PasswordVisibility from './PasswordVisibility'

export default function BeforeLogin() {
  const [passwordInput, setPasswordInput] = useState<HTMLInputElement | null>(null)

  useEffect(() => {
    const input = document.querySelector<HTMLInputElement>('.login__form input[name="password"]')
    setPasswordInput(input)
  }, [])

  return (
    <div className="login-brand">
      <div className="login-brand__identity">
        <span aria-hidden="true" className="login-brand__mark">
          C
        </span>
        <strong>Contexta</strong>
        <span className="login-brand__bars" aria-hidden="true">
          {[14, 23, 18, 30, 20, 27, 34].map((height) => (
            <span key={height} style={{ height }} />
          ))}
        </span>
      </div>
      <h1 className="login-brand__title">Welcome back</h1>
      <p className="login-brand__tagline">Sign in to your editorial workspace.</p>
      {passwordInput?.parentElement &&
        createPortal(<PasswordVisibility input={passwordInput} />, passwordInput.parentElement)}
    </div>
  )
}
