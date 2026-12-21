import { getAppUser, unauthorized } from '@/lib/auth'
import { getClient, intParam, json } from '@/lib/client'
import { storyFilters, storySummary } from '@/lib/stories'

export const GET = async (req: Request) => {
  const params = new URL(req.url).searchParams
  const filter = storyFilters(params)
  if ('error' in filter) return json({ error: filter.error }, 400)
  const { where, source, following } = filter
  const { payload, user } = following
    ? await getAppUser(req)
    : { payload: await getClient(), user: null }
  const page = Math.max(1, intParam(params.get('page'), 1, 1000))
  const empty = () => json({ docs: [], page, totalDocs: 0, totalPages: 1, hasNextPage: false })
  if (following) {
    if (!user) return unauthorized()
    const follows = await payload.find({
      collection: 'story-follows',
      where: { user: { equals: user.id } },
      depth: 0,
      pagination: false,
      select: { story: true },
    })
    if (!follows.docs.length) return empty()
    where.id = { in: follows.docs.map((f) => (typeof f.story === 'string' ? f.story : f.story.id)) }
  }
  if (source) {
    const target = await payload.count({
      collection: source.collection,
      where: {
        id: { equals: source.id },
        ...(source.collection === 'news-items' ? {} : { status: { equals: 'published' } }),
      },
    })
    if (!target.totalDocs) return empty()
  }
  const result = await payload.find({
    collection: 'stories',
    where,
    depth: 0,
    sort: ['-updatedAt', 'id'],
    page,
    limit: Math.max(1, intParam(params.get('limit'), 20)),
  })
  const { totalDocs, totalPages, hasNextPage } = result
  return json({ docs: result.docs.map(storySummary), totalDocs, totalPages, page, hasNextPage })
}
