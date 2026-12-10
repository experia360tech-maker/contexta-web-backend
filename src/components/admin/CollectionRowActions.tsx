'use client'

import {
  EditIcon,
  toast,
  useAuth,
  useConfig,
  useListDrawerContext,
  useListQuery,
} from '@payloadcms/ui'
import { TrashIcon } from '@payloadcms/ui/icons/Trash'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { DefaultCellComponentProps } from 'payload'
import { formatAdminURL } from 'payload/shared'
import { useState } from 'react'

export default function CollectionRowActions({
  collectionSlug,
  rowData,
}: DefaultCellComponentProps) {
  const { permissions } = useAuth()
  const { config } = useConfig()
  const { data, handlePageChange } = useListQuery()
  const { isInDrawer } = useListDrawerContext()
  const router = useRouter()
  const [deleting, setDeleting] = useState(false)
  const collectionPermissions = permissions?.collections?.[collectionSlug]

  if (isInDrawer || rowData.id == null || !collectionPermissions) return null

  const id = encodeURIComponent(rowData.id)
  const documentURL = formatAdminURL({
    adminRoute: config.routes.admin,
    path: `/collections/${collectionSlug}/${id}`,
  })

  async function deleteRecord() {
    if (!window.confirm('Delete this record?')) return

    setDeleting(true)
    try {
      const response = await fetch(`${config.routes.api}/${collectionSlug}/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error()
    } catch {
      toast.error('Could not delete the record.')
      setDeleting(false)
      return
    }

    toast.success('Record deleted.')
    if (data?.docs.length === 1 && data.page && data.page > 1) {
      await handlePageChange?.(data.page - 1)
    } else {
      router.refresh()
    }
  }

  return (
    <div className="collection-row-actions">
      {collectionPermissions.update && (
        <Link aria-label="Edit record" href={documentURL} title="Edit record">
          <EditIcon />
        </Link>
      )}
      {collectionPermissions.delete && (
        <button
          aria-label="Delete record"
          disabled={deleting}
          onClick={() => void deleteRecord()}
          title="Delete record"
          type="button"
        >
          <TrashIcon />
        </button>
      )}
    </div>
  )
}
