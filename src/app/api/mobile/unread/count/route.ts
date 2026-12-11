import type { Where } from 'payload'
import { json } from '@/lib/client'
import { getAppUser, unauthorized } from '@/lib/auth'
import { collectionOf, isReadType } from '@/lib/items'

// GET /api/mobile/unread/count?type=knapp|current-affair   ->  { type, count }   (for the tab badge)
export const GET = async (req: Request) => {
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()

  const type = new URL(req.url).searchParams.get('type') ?? 'knapp'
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
  const res = await payload.count({ collection: collectionOf(type), where })
  return json({ type, count: res.totalDocs })
}
