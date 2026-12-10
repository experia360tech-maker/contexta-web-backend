'use client'

import {
  ListSelection,
  useAuth,
  useBulkUpload,
  useConfig,
  useListDrawerContext,
  useListQuery,
  useModal,
  useSelection,
  useTableColumns,
  useTranslation,
} from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { transformColumnsToSearchParams } from 'payload/shared'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { BookmarkExportButton } from './BookmarkAdmin'

export default function CollectionListCreate({
  collectionSlug,
  hasCreatePermission,
  hasDeletePermission,
  hasTrashPermission,
  newDocumentURL,
}: {
  collectionSlug: string
  hasCreatePermission?: boolean
  hasDeletePermission?: boolean
  hasTrashPermission?: boolean
  newDocumentURL?: string
}) {
  const { isInDrawer } = useListDrawerContext()
  const pathname = usePathname()
  const { columns } = useTableColumns()
  const { query, refineListData, isGroupingBy } = useListQuery()
  const { permissions } = useAuth()
  const { getEntityConfig } = useConfig()
  const { count, toggleAll } = useSelection()
  const [searchActions, setSearchActions] = useState<HTMLElement | null>(null)
  const [bulkSelectionCollection, setBulkSelectionCollection] = useState<string | null>(null)
  const bulkSelectionActive = bulkSelectionCollection === collectionSlug
  const { i18n, t } = useTranslation()
  const { openModal } = useModal()
  const { drawerSlug, setCollectionSlug, setFolderID, setOnSuccess } = useBulkUpload()
  const router = useRouter()
  const isCollectionList = !isInDrawer && !pathname.endsWith('/trash')

  useEffect(() => {
    if (!isCollectionList || !columns?.some(({ accessor }) => accessor === 'actions')) return
    if (columns.filter(({ active }) => active).at(-1)?.accessor === 'actions') return
    if (query?.columns?.at(-1) === 'actions') return

    const savedColumns = columns.filter(
      ({ accessor }) => !['actions', '_select', '_dragHandle'].includes(accessor),
    )
    void refineListData({
      columns: [...(transformColumnsToSearchParams(savedColumns) ?? []), 'actions'],
    })
  }, [columns, isCollectionList, query?.columns, refineListData])

  if (!isCollectionList) return null

  const collection = getEntityConfig({ collectionSlug })
  if (!collection) return null

  const canCreate = Boolean(hasCreatePermission && newDocumentURL)
  const canBulkUpload = Boolean(
    hasCreatePermission &&
    collection.upload?.bulkUpload &&
    !collection.upload.hideFileInputOnCreate,
  )
  const canBulkEdit =
    !collection.disableBulkEdit && permissions?.collections?.[collectionSlug]?.update
  const canBulkDelete = !collection.disableBulkDelete && (hasDeletePermission || hasTrashPermission)
  const canBulkSelect = !isGroupingBy && Boolean(canBulkEdit || canBulkDelete)
  const canExport = collectionSlug === 'bookmarks'
  if (!canCreate && !canBulkUpload && !canBulkSelect && !canExport) return null

  const plural = collection.labels.plural
  const label = typeof plural === 'string' ? plural : (plural[i18n.language] ?? collectionSlug)

  function openBulkUpload() {
    setCollectionSlug(collectionSlug)
    setFolderID(undefined)
    setOnSuccess(() => router.refresh())
    openModal(drawerSlug)
  }

  const toolbar = (
    <div className="collection-list-toolbar">
      {canExport && <BookmarkExportButton />}
      {canBulkSelect && (
        <button
          aria-pressed={bulkSelectionActive}
          className="collection-list-bulk collection-list-bulk-toggle"
          onClick={() => {
            if (bulkSelectionActive && count > 0) toggleAll()
            setBulkSelectionCollection(bulkSelectionActive ? null : collectionSlug)
          }}
          type="button"
        >
          {bulkSelectionActive ? 'Done' : 'Bulk actions'}
        </button>
      )}
      {canBulkUpload && (
        <button
          aria-label={t('upload:bulkUpload')}
          className="collection-list-bulk collection-list-bulk-upload"
          onClick={openBulkUpload}
          type="button"
        >
          <span className="collection-list-upload-label">{t('upload:bulkUpload')}</span>
          <span className="collection-list-upload-short" aria-hidden="true">
            {t('upload:addFiles')}
          </span>
        </button>
      )}
      {canCreate && newDocumentURL && (
        <Link
          aria-label="Create New"
          className="collection-list-create"
          href={newDocumentURL}
          title="Create New"
        >
          <span aria-hidden="true">+</span>
        </Link>
      )}
    </div>
  )

  return (
    <>
      <span
        hidden
        ref={(slot) => {
          const list = slot?.closest('.collection-list__wrap')
          const actions = list?.querySelector<HTMLElement>(
            ':scope > .list-controls > .search-bar > .search-bar__actions',
          )
          if (actions) setSearchActions(actions)
        }}
      />
      {searchActions?.isConnected ? createPortal(toolbar, searchActions) : toolbar}
      {canBulkSelect && bulkSelectionActive && count > 0 && (
        <div className="collection-list-selected-actions">
          <ListSelection
            collectionConfig={collection}
            disableBulkDelete={collection.disableBulkDelete}
            disableBulkEdit={collection.disableBulkEdit}
            hasDeletePermission={hasDeletePermission}
            hasTrashPermission={hasTrashPermission}
            label={label}
            modalPrefix="collection-toolbar"
          />
        </div>
      )}
    </>
  )
}
