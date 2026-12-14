'use client'

import {
  useBulkUpload,
  useConfig,
  useListDrawerContext,
  useListQuery,
  useModal,
  useTableColumns,
  useTranslation,
} from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { transformColumnsToSearchParams } from 'payload/shared'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { newsLanguages } from '@/lib/news/language'
import { BookmarkExportButton } from './BookmarkAdmin'

export default function CollectionListCreate({
  collectionSlug,
  hasCreatePermission,
  newDocumentURL,
}: {
  collectionSlug: string
  hasCreatePermission?: boolean
  newDocumentURL?: string
}) {
  const { isInDrawer } = useListDrawerContext()
  const pathname = usePathname()
  const { columns } = useTableColumns()
  const { query, refineListData } = useListQuery()
  const { getEntityConfig } = useConfig()
  const [searchActions, setSearchActions] = useState<HTMLElement | null>(null)
  const { t } = useTranslation()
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
  const canExport = collectionSlug === 'bookmarks'
  const isNews = collectionSlug === 'news-items'
  const language = 'newsLanguage' in query ? query.newsLanguage : undefined
  if (!canCreate && !canBulkUpload && !canExport && !isNews) return null

  function openBulkUpload() {
    setCollectionSlug(collectionSlug)
    setFolderID(undefined)
    setOnSuccess(() => router.refresh())
    openModal(drawerSlug)
  }

  const toolbar = (
    <div className="collection-list-toolbar">
      {isNews && (
        <select
          aria-label="News language"
          className="collection-table-page-size"
          value={language === 'mr' || language === 'gu' ? language : 'en'}
          onChange={(event) => {
            const nextQuery = { newsLanguage: event.target.value, page: 1 }
            void refineListData(nextQuery)
          }}
        >
          {newsLanguages.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      )}
      {canExport && <BookmarkExportButton />}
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
    </>
  )
}
