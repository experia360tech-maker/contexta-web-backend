'use client'

import {
  SaveButton,
  toast,
  useConfig,
  useDocumentInfo,
  useListDrawerContext,
  useListQuery,
} from '@payloadcms/ui'
import { useState } from 'react'

export function BookmarkListDescription() {
  const { collectionSlug } = useListQuery()
  const { isInDrawer } = useListDrawerContext()
  if (collectionSlug !== 'bookmarks' || isInDrawer) return null

  return (
    <div className="bookmark-list-heading">
      <div>
        <h1>Bookmarks</h1>
        <p>Inspect and filter saved bookmarks for knapps and news items.</p>
      </div>
    </div>
  )
}

export function BookmarkExportButton() {
  const { query } = useListQuery()
  const { config } = useConfig()
  const [exporting, setExporting] = useState(false)

  async function exportBookmarks() {
    setExporting(true)
    try {
      const response = await fetch(`${config.routes.api}/bookmarks/export-csv`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ search: query.search, where: query.where, sort: query.sort }),
      })
      if (!response.ok) throw new Error()

      const url = URL.createObjectURL(await response.blob())
      const link = document.createElement('a')
      link.href = url
      link.download = 'bookmarks.csv'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      toast.error('Could not export bookmarks.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <button
      aria-label={exporting ? 'Exporting CSV' : 'Export CSV'}
      className="bookmark-export"
      disabled={exporting}
      onClick={() => void exportBookmarks()}
      type="button"
    >
      <span className="bookmark-export-label">{exporting ? 'Exporting…' : 'Export CSV'}</span>
      <span aria-hidden="true" className="bookmark-export-short">
        {exporting ? 'Export…' : 'Export'}
      </span>
    </button>
  )
}

export function BookmarkSaveButton() {
  const { id } = useDocumentInfo()
  return <SaveButton label={id == null ? 'Save Bookmark' : undefined} />
}

export function BookmarkDetailsHeading() {
  return (
    <div className="bookmark-details-heading">
      <h2>Bookmark Details</h2>
      <p>Link an app user to a specific knapp or news item.</p>
    </div>
  )
}
