import type { Where } from 'payload'
import { getClient, intParam, json } from '@/lib/client'
import { toCurrentAffair, toKnapp, toNews } from '@/lib/mappers'

// GET /api/mobile/search?q=repo&type=knapp|news|current-affairs&limit=10
// -> { query, knapps: [], news: [], currentAffairs: [] }   (leave out "type" to search all three)
// Only published Knapps and Current Affairs are searched. Matches are case-insensitive, anywhere in the text.

const rank = <T extends { publishedAt: string }>(items: T[], title: (i: T) => string, q: string) => {
  const needle = q.toLowerCase()
  const hit = (i: T) => (title(i).toLowerCase().includes(needle) ? 0 : 1) // title matches first
  return [...items].sort((a, b) => hit(a) - hit(b) || b.publishedAt.localeCompare(a.publishedAt))
}

export const GET = async (req: Request) => {
  const sp = new URL(req.url).searchParams
  const q = (sp.get('q') ?? '').trim().slice(0, 100)
  if (q.length < 2) return json({ error: 'Type at least 2 characters' }, 400)

  const type = sp.get('type')
  if (type && !['knapp', 'news', 'current-affairs'].includes(type)) {
    return json({ error: "type must be 'knapp', 'news' or 'current-affairs'" }, 400)
  }
  const limit = intParam(sp.get('limit'), 10, 20)
  const want = (t: string) => !type || type === t

  const published: Where = { status: { equals: 'published' } }
  const payload = await getClient()

  const [knapps, news, current] = await Promise.all([
    want('knapp')
      ? payload.find({
          collection: 'knapps',
          where: {
            and: [published, { or: [{ title: { contains: q } }, { summary: { contains: q } }, { what: { contains: q } }, { why: { contains: q } }] }],
          },
          sort: '-publishedAt', limit: 50, depth: 1, pagination: false,
        })
      : null,
    want('news')
      ? payload.find({
          collection: 'news-items',
          where: { or: [{ headline: { contains: q } }, { snippet: { contains: q } }, { source: { contains: q } }] },
          sort: '-publishedAt', limit: 50, depth: 1, pagination: false,
        })
      : null,
    want('current-affairs')
      ? payload.find({
          collection: 'current-affairs',
          where: {
            and: [published, { or: [{ title: { contains: q } }, { summary: { contains: q } }, { introduction: { contains: q } }] }],
          },
          sort: '-publishedAt', limit: 50, depth: 0, pagination: false,
        })
      : null,
  ])

  return json({
    query: q,
    knapps: rank((knapps?.docs ?? []).map(toKnapp), (i) => i.title, q).slice(0, limit),
    news: rank((news?.docs ?? []).map(toNews), (i) => i.headline, q).slice(0, limit),
    currentAffairs: rank((current?.docs ?? []).map(toCurrentAffair), (i) => i.title, q).slice(0, limit),
  })
}
