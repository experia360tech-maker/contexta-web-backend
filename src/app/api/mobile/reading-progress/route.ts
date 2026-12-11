import { json } from '@/lib/client'
import { getAppUser, readBody, unauthorized } from '@/lib/auth'
import { isReadType, markRead, publishedIds } from '@/lib/items'
import { toCurrentAffair, toKnapp } from '@/lib/mappers'

const TABS = ['what', 'why', 'when', 'where', 'who', 'how'] as const
type Tab = (typeof TABS)[number]

// GET /api/mobile/reading-progress
// -> the article the user most recently left unfinished, or null.
//    { itemType, itemId, tab, scrollPercent, updatedAt, item }   (item = the full Knapp / Current Affair)
export const GET = async (req: Request) => {
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()

  const res = await payload.find({
    collection: 'reading-progress',
    where: { and: [{ user: { equals: user.id } }, { completed: { equals: false } }] },
    sort: '-updatedAt',
    limit: 5,
    depth: 0,
  })

  for (const p of res.docs) {
    try {
      if (p.itemType === 'knapp') {
        const k = await payload.findByID({ collection: 'knapps', id: p.itemId, depth: 1 })
        if (k.status !== 'published') continue
        return json({ itemType: p.itemType, itemId: p.itemId, tab: p.tab ?? null, scrollPercent: p.scrollPercent ?? 0, updatedAt: p.updatedAt, item: toKnapp(k) })
      }
      const a = await payload.findByID({ collection: 'current-affairs', id: p.itemId, depth: 0 })
      if (a.status !== 'published') continue
      return json({ itemType: p.itemType, itemId: p.itemId, tab: null, scrollPercent: p.scrollPercent ?? 0, updatedAt: p.updatedAt, item: toCurrentAffair(a) })
    } catch {
      // the article was deleted; try the next one
    }
  }
  return json(null)
}

// PUT /api/mobile/reading-progress
// { itemType: 'knapp' | 'current-affair', itemId, tab?: 'what'..'how', scrollPercent?: 0-100, completed?: boolean }
// Call when the user leaves an article (or every few seconds while reading).
// Send completed: true when they reach the end. It also removes the "Continue reading" card.
// Saving progress also marks the article as read.
export const PUT = async (req: Request) => {
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()

  const body = await readBody(req)
  const itemType = body?.itemType
  const itemId = typeof body?.itemId === 'string' ? body.itemId.trim() : ''
  if (!isReadType(itemType) || !itemId) {
    return json({ error: "itemType must be 'knapp' or 'current-affair', and itemId is required" }, 400)
  }

  let tab: Tab | undefined
  if (body?.tab !== undefined && body.tab !== null && body.tab !== '') {
    if (!TABS.includes(body.tab as Tab)) return json({ error: 'tab must be what, why, when, where, who or how' }, 400)
    tab = body.tab as Tab
  }

  let scrollPercent: number | undefined
  if (body?.scrollPercent !== undefined && body.scrollPercent !== null) {
    if (typeof body.scrollPercent !== 'number' || !Number.isFinite(body.scrollPercent) || body.scrollPercent < 0 || body.scrollPercent > 100) {
      return json({ error: 'scrollPercent must be a number from 0 to 100' }, 400)
    }
    scrollPercent = Math.round(body.scrollPercent)
  }

  if (body?.completed !== undefined && typeof body.completed !== 'boolean') {
    return json({ error: 'completed must be true or false' }, 400)
  }
  const completed = body?.completed === true

  const ok = await publishedIds(payload, itemType, [itemId]).catch(() => new Set<string>())
  if (!ok.has(itemId)) return json({ error: 'Item not found' }, 404)

  const existing = await payload.find({
    collection: 'reading-progress',
    where: { and: [{ user: { equals: user.id } }, { itemType: { equals: itemType } }, { itemId: { equals: itemId } }] },
    limit: 1,
    depth: 0,
  })

  const data = {
    ...(itemType === 'knapp' && tab ? { tab } : {}),
    ...(scrollPercent !== undefined ? { scrollPercent } : {}),
    completed, // reading again without "completed" re-opens a finished article
  }
  if (existing.docs[0]) {
    await payload.update({ collection: 'reading-progress', id: existing.docs[0].id, data })
  } else {
    try {
      await payload.create({ collection: 'reading-progress', data: { user: user.id, itemType, itemId, ...data } })
    } catch {
      // created by a parallel request; the next save will update it
    }
  }

  await markRead(payload, user.id, itemType, itemId)
  return json({ saved: true, itemType, itemId, completed })
}
