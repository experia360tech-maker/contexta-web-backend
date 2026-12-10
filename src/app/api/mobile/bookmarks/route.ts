import { json } from '@/lib/client'
import { getAppUser, unauthorized } from '@/lib/auth'
import { toKnapp, toNews } from '@/lib/mappers'

// GET /api/mobile/bookmarks?type=knapp|news
// -> [{ itemType, itemId, savedAt, item }]  newest saved first. "item" is the full Knapp/News (null if it was removed).
export const GET = async (req: Request) => {
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()

  const type = new URL(req.url).searchParams.get('type')
  const res = await payload.find({
    collection: 'bookmarks',
    where: {
      and: [{ user: { equals: user.id } }, ...(type === 'knapp' || type === 'news' ? [{ itemType: { equals: type } }] : [])],
    },
    sort: '-createdAt',
    limit: 500,
    pagination: false,
    depth: 0,
  })

  const knappIds = res.docs.filter((b) => b.itemType === 'knapp').map((b) => b.itemId)
  const newsIds = res.docs.filter((b) => b.itemType === 'news').map((b) => b.itemId)

  const [knapps, news] = await Promise.all([
    knappIds.length
      ? payload.find({
          collection: 'knapps',
          where: { and: [{ id: { in: knappIds } }, { status: { equals: 'published' } }] },
          limit: knappIds.length, depth: 1, pagination: false,
        })
      : null,
    newsIds.length
      ? payload.find({ collection: 'news-items', where: { id: { in: newsIds } }, limit: newsIds.length, depth: 1, pagination: false })
      : null,
  ])
  const knappMap = new Map((knapps?.docs ?? []).map((d) => [String(d.id), toKnapp(d)]))
  const newsMap = new Map((news?.docs ?? []).map((d) => [String(d.id), toNews(d)]))

  return json(
    res.docs.map((b) => ({
      itemType: b.itemType,
      itemId: b.itemId,
      savedAt: b.createdAt,
      item: (b.itemType === 'knapp' ? knappMap.get(b.itemId) : newsMap.get(b.itemId)) ?? null,
    })),
  )
}
