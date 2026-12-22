import type { Where } from 'payload'
import { getClient, intParam, json } from '@/lib/client'
import { newsLanguages } from '@/lib/news/language'
import { isContentId, relatedTypes, viewSummary } from '@/lib/view360'

export const GET = async (req: Request) => {
  const params = new URL(req.url).searchParams
  const language = params.get('language')
  const itemType = params.get('itemType')
  const itemId = params.get('itemId')
  const page = Math.max(1, intParam(params.get('page'), 1, 1000))
  const limit = Math.max(1, intParam(params.get('limit'), 20))
  const where: Where = { status: { equals: 'published' } }
  if (language !== null) {
    if (!newsLanguages.some((l) => l.value === language))
      return json({ error: 'Use en, mr or gu' }, 400)
    where.language = { equals: language }
  }
  const target =
    itemType && Object.hasOwn(relatedTypes, itemType)
      ? relatedTypes[itemType as keyof typeof relatedTypes]
      : null
  if ((itemType !== null || itemId !== null) && (!target || !itemId || !isContentId(itemId))) {
    return json(
      { error: 'Send itemType (knapp, news, current-affair or story) and itemId together' },
      400,
    )
  }
  const payload = await getClient()
  if (target && itemId) {
    const source = await payload.count({
      collection: target.collection,
      where: {
        id: { equals: itemId },
        ...(target.collection === 'news-items' ? {} : { status: { equals: 'published' } }),
      },
    })
    if (!source.totalDocs)
      return json({ docs: [], totalDocs: 0, page, totalPages: 1, hasNextPage: false })
    where[target.field] = { in: [itemId] }
  }
  const { docs, totalDocs, totalPages, hasNextPage } = await payload.find({
    collection: 'views-360',
    where,
    sort: ['-updatedAt', 'id'],
    depth: 0,
    page,
    limit,
  })
  return json({ docs: docs.map(viewSummary), totalDocs, page, totalPages, hasNextPage })
}
