import type { Endpoint, ListQuery } from 'payload'
import { mergeListSearchAndWhere } from 'payload/shared'
import { can } from '@/lib/access'

export const bookmarkSearchFields = ['id', 'itemId', 'user.email']

function csvCell(value: string) {
  const safeValue = /^[\s]*[=+@-]|^[\t\r\n]/.test(value) ? `'${value}` : value
  return `"${safeValue.replaceAll('"', '""')}"`
}

export const exportBookmarks: Endpoint = {
  path: '/export-csv',
  method: 'post',
  handler: async (req) => {
    if (!can(req.user, 'learners')) return new Response(null, { status: 403 })

    const { search, sort, where } = ((await req.json?.()) ?? {}) as ListQuery
    const bookmarks = await req.payload.find({
      collection: 'bookmarks',
      depth: 1,
      overrideAccess: false,
      pagination: false,
      req,
      sort,
      where: mergeListSearchAndWhere({
        collectionConfig: req.payload.collections.bookmarks.config,
        search: search ?? '',
        where,
      }),
    })

    const rows = bookmarks.docs.map(({ user, itemType, itemId, createdAt }) =>
      [typeof user === 'object' && user ? user.email : (user ?? ''), itemType, itemId, createdAt]
        .map(csvCell)
        .join(','),
    )

    return new Response(['User,Item Type,Item ID,Created At', ...rows].join('\r\n'), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="bookmarks.csv"',
        'Cache-Control': 'no-store',
      },
    })
  },
}
