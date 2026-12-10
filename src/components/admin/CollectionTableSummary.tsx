'use client'

import { useConfig, useListDrawerContext, useListQuery, useTranslation } from '@payloadcms/ui'

export default function CollectionTableSummary({ collectionSlug }: { collectionSlug: string }) {
  const { data, handlePerPageChange, isGroupingBy } = useListQuery()
  const { isInDrawer } = useListDrawerContext()
  const { getEntityConfig } = useConfig()
  const { t } = useTranslation()

  if (isInDrawer || isGroupingBy || !data?.totalDocs || !handlePerPageChange) return null

  const page = data.page ?? 1
  const first = (page - 1) * data.limit + 1
  const last = Math.min(page * data.limit, data.totalDocs)
  const limits = getEntityConfig({ collectionSlug })?.admin.pagination?.limits
  if (!limits) return null
  const pageSizes = limits.includes(data.limit)
    ? limits
    : [...limits, data.limit].sort((a, b) => a - b)

  return (
    <div className="collection-table-summary">
      <select
        aria-label="Rows per page"
        className="collection-table-page-size"
        onChange={(event) => void handlePerPageChange(Number(event.target.value))}
        value={data.limit}
      >
        {pageSizes.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
      <span>
        {first}-{last} {t('general:of')} {data.totalDocs}
      </span>
    </div>
  )
}
