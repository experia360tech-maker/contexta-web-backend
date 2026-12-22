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
    <>
      <aside className="login-story">
        <div className="login-brand__identity">
          <span aria-hidden="true" className="login-brand__mark">C</span>
          <strong>Contexta</strong>
        </div>
        <div className="login-story__copy">
          <h2>Give every story <em>context.</em></h2>
          <p>Turn headlines into Knapps, connect events in timelines and bring different perspectives together.</p>
        </div>
        <svg className="login-story__art" viewBox="0 0 400 240" aria-hidden="true" fill="none">
          <circle cx="200" cy="140" r="130" stroke="#ffffff26" strokeDasharray="3 6" />
          <circle cx="200" cy="140" r="168" stroke="#ffffff18" />
          <g className="login-story__sheet">
            <rect x="99" y="37" width="210" height="172" rx="14" fill="#a5b4fc" transform="rotate(9 204 123)" />
            <rect x="88" y="30" width="210" height="172" rx="14" fill="#c7d2fe" transform="rotate(-7 193 116)" />
            <rect x="92" y="23" width="210" height="180" rx="14" fill="white" />
            <rect x="109" y="40" width="176" height="83" rx="7" fill="#e0e7ff" />
            <circle cx="241" cy="68" r="16" fill="#ffbf75" />
            <path d="M109 104L167 56L234 123H116Q109 123 109 116Z" fill="#a5b4fc" />
            <path d="M144 123L208 75L264 123Z" fill="#6366f1" />
            <path d="M212 123L263 88L285 104V116Q285 123 278 123Z" fill="#3730a3" />
            <path d="M113 141H248" stroke="#312e81" strokeWidth="8" strokeLinecap="round" />
            <path d="M112 161H278M112 176H214" stroke="#c7d2fe" strokeWidth="6" strokeLinecap="round" />
          </g>
          <g className="login-story__stamp">
            <circle cx="298" cy="168" r="28" fill="#a7f3d0" stroke="#fff" strokeWidth="4" />
            <path d="M286 168L295 177L311 159" stroke="#125743" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5" />
          </g>
          <path d="M48 76V96M38 86H58M348 48V62M341 55H355" stroke="#fde68a" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </aside>
      <div className="login-brand">
        <h1 className="login-brand__title">Welcome back</h1>
        <p className="login-brand__tagline">Sign in to your editorial workspace.</p>
        {passwordInput?.parentElement &&
          createPortal(<PasswordVisibility input={passwordInput} />, passwordInput.parentElement)}
      </div>
    </>
  )
}
