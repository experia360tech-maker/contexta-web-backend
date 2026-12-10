'use client'

import { SelectField, useEditDepth, useField, useFormFields } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import { type ComponentProps, useState } from 'react'
import { createPortal } from 'react-dom'

function useUserFormPage() {
  const pathname = usePathname()
  const depth = useEditDepth()
  return depth <= 1 && /\/collections\/users\/[^/]+$/.test(pathname)
}

function PasswordVisibility({ input }: { input: HTMLInputElement }) {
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

export function UserProfileHeading() {
  const isUserForm = useUserFormPage()
  const isCreatePage = usePathname().endsWith('/create')
  const [passwordInputs, setPasswordInputs] = useState<HTMLInputElement[]>([])
  if (!isUserForm) return null

  return (
    <header
      className="user-profile-heading"
      ref={(heading) => {
        if (!heading) return
        const inputs = Array.from(
          heading
            .closest('.document-fields__edit')
            ?.querySelectorAll<HTMLInputElement>('.auth-fields__changing-password input') ?? [],
        )
        setPasswordInputs((current) =>
          inputs.length === current.length &&
          inputs.every((input, index) => input === current[index])
            ? current
            : inputs,
        )
      }}
    >
      <div>
        <h2>Account &amp; Profile</h2>
        <p>Login credentials and member identity.</p>
      </div>
      {isCreatePage && <span className="user-member-label">New Member</span>}
      {passwordInputs.map((input) =>
        input.parentElement
          ? createPortal(<PasswordVisibility input={input} />, input.parentElement, input.id)
          : null,
      )}
    </header>
  )
}

type UserStatusProps = ComponentProps<typeof SelectField>

function UserStatusCards({ field, path, readOnly }: UserStatusProps) {
  const { disabled, errorMessage, setValue, showError, value } = useField<string>({ path })
  const role = useFormFields(([fields]) => fields.role?.value)
  const roleLabel =
    typeof role === 'string' ? role.charAt(0).toUpperCase() + role.slice(1) : 'Writer'

  return (
    <section className="user-access-card" aria-labelledby="user-access-heading">
      <header>
        <h2 id="user-access-heading">Access &amp; Status</h2>
        <p>Set the account status and review its assigned role.</p>
      </header>
      <fieldset
        disabled={disabled || readOnly}
        aria-describedby={showError ? 'user-status-error' : undefined}
      >
        <legend>Account Status {field.required && <span aria-hidden="true">*</span>}</legend>
        {field.options.map((option) => {
          const status = typeof option === 'string' ? option : option.value
          const label =
            typeof option === 'object' && typeof option.label === 'string' ? option.label : status
          return (
            <label className="user-status-option" key={status}>
              <input
                checked={value === status}
                name={path}
                onChange={() => setValue(status)}
                required={field.required}
                type="radio"
                value={status}
              />
              {label}
            </label>
          )
        })}
        {showError && (
          <p id="user-status-error" role="alert">
            {errorMessage}
          </p>
        )}
      </fieldset>
      <div className="user-role-scope">
        <h3>Role Scope</h3>
        <p>{roleLabel} is the role assigned to this workspace member.</p>
      </div>
    </section>
  )
}

export function UserStatusField(props: UserStatusProps) {
  const isUserForm = useUserFormPage()
  return isUserForm ? <UserStatusCards {...props} /> : <SelectField {...props} />
}
