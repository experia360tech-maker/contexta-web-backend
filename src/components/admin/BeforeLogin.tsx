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
      <div className="login-brand__mark">C</div>
      <h1 className="login-brand__title">Contexta Studio</h1>
      <p className="login-brand__tagline">Your editorial workspace for stories, quizzes and news.</p>
      {passwordInput?.parentElement &&
        createPortal(<PasswordVisibility input={passwordInput} />, passwordInput.parentElement)}
    </div>
  )
}
