import { json } from '@/lib/client'
import { getAppUser, unauthorized } from '@/lib/auth'
import { existingIds, isItemType } from '@/lib/bookmarks'

type Ctx = { params: Promise<{ type: string; id: string }> }

// PUT /api/mobile/bookmarks/knapp/:id   -> saves a bookmark (safe to call twice)
export const PUT = async (req: Request, { params }: Ctx) => {
  const { type, id } = await params
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()
  if (!isItemType(type)) return json({ error: "type must be 'knapp' or 'news'" }, 400)

  const ok = await existingIds(payload, type, [id]).catch(() => new Set<string>())
  if (!ok.has(id)) return json({ error: 'Item not found' }, 404)

  const found = await payload.find({
    collection: 'bookmarks',
    where: { and: [{ user: { equals: user.id } }, { itemType: { equals: type } }, { itemId: { equals: id } }] },
    limit: 1,
    depth: 0,
  })
  if (!found.docs[0]) {
    await payload.create({ collection: 'bookmarks', data: { user: user.id, itemType: type, itemId: id } })
  }
  return json({ bookmarked: true, itemType: type, itemId: id })
}

// DELETE /api/mobile/bookmarks/knapp/:id  -> removes the bookmark
export const DELETE = async (req: Request, { params }: Ctx) => {
  const { type, id } = await params
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()
  if (!isItemType(type)) return json({ error: "type must be 'knapp' or 'news'" }, 400)

  await payload.delete({
    collection: 'bookmarks',
    where: { and: [{ user: { equals: user.id } }, { itemType: { equals: type } }, { itemId: { equals: id } }] },
  })
  return json({ bookmarked: false, itemType: type, itemId: id })
}
