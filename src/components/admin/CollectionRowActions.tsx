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
import { articleActions, articles } from '@/lib/access'
import { useState } from 'react'

export default function CollectionRowActions({
  collectionSlug,
  rowData,
}: DefaultCellComponentProps) {
  const { permissions, user } = useAuth()
  const { config } = useConfig()
  const { data, handlePageChange } = useListQuery()
  const { isInDrawer } = useListDrawerContext()
  const router = useRouter()
  const [deleting, setDeleting] = useState(false)
  const collectionPermissions = permissions?.collections?.[collectionSlug]

  if (isInDrawer || rowData.id == null || !collectionPermissions) return null

  const actions = articles.includes(collectionSlug) ? articleActions(user, rowData) : null
  const action = !actions || actions.edit ? 'Edit record'
    : actions.publish ? 'Publish submission'
    : actions.review ? 'Review submission' : actions.reopen ? 'Return to draft' : null
  const canUpdate = collectionPermissions.update && action
  const canDelete = collectionPermissions.delete &&
    !(collectionSlug === 'users' && user?.id === rowData.id)
  if (!canUpdate && !canDelete) return null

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
      {canUpdate && (
        <Link aria-label={canUpdate} href={documentURL} title={canUpdate}>
          {action === 'Edit record' ? <EditIcon /> : <span aria-hidden>{actions?.publish ? '↑' : actions?.review ? '✓' : '↶'}</span>}
        </Link>
      )}
      {canDelete && (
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
