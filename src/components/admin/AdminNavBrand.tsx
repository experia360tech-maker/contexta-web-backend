import React from 'react'
import { NavToggler } from '@payloadcms/ui'
import SubmitConfirmationListener from './SubmitConfirmationListener'

export default function AdminNavBrand() {
  return (
    <>
      <SubmitConfirmationListener />
      <NavToggler className="contexta-admin-brand contexta-admin-brand__toggle">
        <span className="contexta-admin-brand__mark" aria-hidden="true">
          C
        </span>
        <span className="contexta-admin-brand__copy">
          <strong>Contexta</strong>
          <small>Admin Console</small>
        </span>
      </NavToggler>
    </>
  )
}
