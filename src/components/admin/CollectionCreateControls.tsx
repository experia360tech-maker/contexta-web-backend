'use client'

import { useAuth, useConfig, useDocumentInfo, useEditDepth, useTranslation } from '@payloadcms/ui'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { formatAdminURL } from 'payload/shared'
import CollectionSaveButton from './CollectionSaveButton'

export default function CollectionCreateControls() {
  const { docConfig, id, hasSavePermission } = useDocumentInfo()
  const { user } = useAuth()
  const { config } = useConfig()
  const { i18n } = useTranslation()
  const depth = useEditDepth()
  const [actionsTarget, setActionsTarget] = useState<HTMLElement | null>(null)

  useEffect(() => {
    if (depth > 1) return

    const form = document.querySelector('.collection-edit__form')
    const main = form?.querySelector('.collection-edit__main')

    if (!form || !main) return

    const footer = document.createElement('div')
    footer.className = 'collection-form-actions-container'
    main.append(footer)
    setActionsTarget(footer)

    return () => footer.remove()
  }, [depth])

  if (depth > 1 || !docConfig || !('slug' in docConfig) || !('labels' in docConfig)) {
    return null
  }

  const { labels, slug } = docConfig
  const singular =
    typeof labels.singular === 'string' ? labels.singular : labels.singular[i18n.language]
  const plural = typeof labels.plural === 'string' ? labels.plural : labels.plural[i18n.language]
  const selfService = slug === 'users' && user?.role !== 'admin'
  const listURL = selfService ? config.routes.admin : formatAdminURL({
    adminRoute: config.routes.admin,
    path: `/collections/${slug}`,
  })

  return (
    <>
      {id == null && (
        <div className="collection-create-heading">
          <Link href={listURL}>← Back to {plural ?? slug}</Link>
          <h1>{singular ? `Create ${singular}` : 'Create New'}</h1>
          {typeof docConfig.admin.description === 'string' && <p>{docConfig.admin.description}</p>}
        </div>
      )}
      {actionsTarget &&
        createPortal(
          <div className="collection-form-actions">
            <Link className="collection-create-cancel" href={listURL}>
              {hasSavePermission ? 'Cancel' : selfService ? 'Dashboard' : 'Back to list'}
            </Link>
            <CollectionSaveButton />
          </div>,
          actionsTarget,
        )}
    </>
  )
}
