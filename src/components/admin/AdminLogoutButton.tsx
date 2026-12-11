'use client'

import { ConfirmationModal, useConfig, useModal } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { formatAdminURL } from 'payload/shared'

const modalSlug = 'contexta-confirm-logout'

export default function AdminLogoutButton() {
  const { config } = useConfig()
  const { openModal } = useModal()
  const router = useRouter()
  const logoutUrl = formatAdminURL({
    adminRoute: config.routes.admin,
    path: config.admin.routes.logout,
  })

  return (
    <>
      <button
        aria-haspopup="dialog"
        className="contexta-admin-logout__button"
        onClick={() => openModal(modalSlug)}
        type="button"
      >
        <span aria-hidden="true">⇥</span>
        Log out
      </button>
      <ConfirmationModal
        body="Are you sure you want to log out?"
        cancelLabel="Cancel"
        confirmLabel="Log out"
        heading="Log out"
        modalSlug={modalSlug}
        onConfirm={() => router.push(logoutUrl)}
      />
    </>
  )
}
