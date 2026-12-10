'use client'

import { useConfig, useDocumentInfo, useEditDepth, useTranslation } from '@payloadcms/ui'
import Link from 'next/link'
import { formatAdminURL } from 'payload/shared'

export default function CollectionCreateControls() {
  const { docConfig, id } = useDocumentInfo()
  const { config } = useConfig()
  const { i18n } = useTranslation()
  const depth = useEditDepth()

  if (id != null || depth > 1 || !docConfig || !('slug' in docConfig) || !('labels' in docConfig)) {
    return null
  }

  const { labels, slug } = docConfig
  const singular =
    typeof labels.singular === 'string' ? labels.singular : labels.singular[i18n.language]
  const plural = typeof labels.plural === 'string' ? labels.plural : labels.plural[i18n.language]
  const listURL = formatAdminURL({
    adminRoute: config.routes.admin,
    path: `/collections/${slug}`,
  })

  return (
    <>
      <div className="collection-create-heading">
        <Link href={listURL}>← Back to {plural ?? slug}</Link>
        <h1>{singular ? `Create ${singular}` : 'Create New'}</h1>
      </div>
      <Link className="collection-create-cancel" href={listURL}>
        Cancel
      </Link>
    </>
  )
}
