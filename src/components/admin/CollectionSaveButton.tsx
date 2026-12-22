'use client'

import { SaveButton, useDocumentInfo, useEditDepth, useTranslation } from '@payloadcms/ui'

export default function CollectionSaveButton() {
  const { docConfig, id, hasSavePermission } = useDocumentInfo()
  const { i18n } = useTranslation()
  const depth = useEditDepth()
  if (!hasSavePermission) return null
  const singular = docConfig && 'labels' in docConfig ? docConfig.labels.singular : undefined
  const label = typeof singular === 'string' ? singular : singular?.[i18n.language]

  return <SaveButton label={id == null && depth <= 1 && label ? `Save ${label}` : undefined} />
}
