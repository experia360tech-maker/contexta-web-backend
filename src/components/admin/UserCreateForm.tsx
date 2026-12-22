'use client'

import { SelectField, useAuth, useDocumentInfo, useEditDepth, useField, useFormFields } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import { type ComponentProps, useState } from 'react'
import { createPortal } from 'react-dom'
import PasswordVisibility from './PasswordVisibility'

function useUserFormPage() {
  const pathname = usePathname()
  const depth = useEditDepth()
  return depth <= 1 && /\/collections\/users\/[^/]+$/.test(pathname)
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
  const { user } = useAuth()
  const { id } = useDocumentInfo()
  const self = id != null && id === user?.id
  const role = useFormFields(([fields]) => fields.role?.value)
  const roleLabel =
    typeof role === 'string' ? role.charAt(0).toUpperCase() + role.slice(1) : 'Writer'

  return (
    <section className="user-access-card" aria-labelledby="user-access-heading">
      <header>
        <h2 id="user-access-heading">Access &amp; Status</h2>
        <p>
          {self ? 'Another administrator must change your role or account status.'
            : id == null ? 'Choose whether this staff member can sign in.'
            : 'Changing access signs this member out on all devices.'}
        </p>
      </header>
      <fieldset
        disabled={disabled || readOnly || self}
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
      {value === 'locked' && (
        <p role="status">Locked accounts cannot sign in or reset their password until reactivated.</p>
      )}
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
