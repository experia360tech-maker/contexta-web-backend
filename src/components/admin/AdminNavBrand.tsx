'use client'

import React from 'react'
import { Link, NavToggler, useAuth, useConfig } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import SubmitConfirmationListener from './SubmitConfirmationListener'

export default function AdminNavBrand() {
  const dashboard = useConfig().config.routes.admin
  const { permissions } = useAuth()
  const showReports = permissions?.collections?.['app-users']?.read
  const path = usePathname().replace(/\/$/, '')
  const active = path === dashboard
  const challenge = path === dashboard + '/daily-challenge'
  const exam = path === dashboard + '/exam-mode'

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
      <Link
        id="nav-dashboard"
        href={dashboard}
        className={active ? 'nav__link active' : 'nav__link'}
        aria-current={active ? 'page' : undefined}
      >
        Dashboard
      </Link>
      {showReports && (
        <>
          <Link
            id="nav-exam-mode"
            href={dashboard + '/exam-mode'}
            className={exam ? 'nav__link active' : 'nav__link'}
            aria-current={exam ? 'page' : undefined}
          >
            Exam Mode
          </Link>
          <Link
            id="nav-daily-challenge"
            href={dashboard + '/daily-challenge'}
            className={challenge ? 'nav__link active' : 'nav__link'}
            aria-current={challenge ? 'page' : undefined}
          >
            Daily Challenge
          </Link>
        </>
      )}
    </>
  )
}
