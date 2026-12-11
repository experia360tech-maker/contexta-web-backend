import type { Where } from 'payload'
import { intParam, json } from '@/lib/client'
import { getAppUser, unauthorized } from '@/lib/auth'
import { collectionOf, isReadType } from '@/lib/items'
import { toCurrentAffair, toKnapp } from '@/lib/mappers'

// GET /api/mobile/unread?type=knapp|current-affair&page=1&limit=20
// Published items the user has not opened yet, newest first. Default type is knapp.
export const GET = async (req: Request) => {
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()

  const sp = new URL(req.url).searchParams
  const type = sp.get('type') ?? 'knapp'
  if (!isReadType(type)) return json({ error: "type must be 'knapp' or 'current-affair'" }, 400)

  const reads = await payload.find({
    collection: 'reads',
    where: { and: [{ user: { equals: user.id } }, { itemType: { equals: type } }] },
    limit: 5000, pagination: false, depth: 0,
  })
  const readIds = reads.docs.map((r) => r.itemId)

  const where: Where = {
    and: [{ status: { equals: 'published' } }, ...(readIds.length ? [{ id: { not_in: readIds } }] : [])],
  }
  const res = await payload.find({
    collection: collectionOf(type),
    where,
    sort: '-publishedAt',
    page: intParam(sp.get('page'), 1, 1000),
    limit: intParam(sp.get('limit'), 20),
    depth: 1,
  })

  return json(
    res.docs.map((d) => (type === 'knapp' ? toKnapp(d as Parameters<typeof toKnapp>[0]) : toCurrentAffair(d as Parameters<typeof toCurrentAffair>[0]))),
  )
}
