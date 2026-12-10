import { json } from '@/lib/client'
import { getAppUser, readBody, unauthorized } from '@/lib/auth'
import { existingIds, isItemType, type ItemType } from '@/lib/bookmarks'

// POST /api/mobile/bookmarks/sync   { items: [{ itemType, itemId }] }
// Use right after login to upload bookmarks saved on the device. Adds only the missing ones.
// -> { added, items: [{ itemType, itemId }] }  (the full list saved on the server)
export const POST = async (req: Request) => {
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()

  const body = await readBody(req)
  const raw = Array.isArray(body?.items) ? (body.items as unknown[]).slice(0, 500) : []
  const wanted: { itemType: ItemType; itemId: string }[] = []
  for (const r of raw) {
    const o = r as { itemType?: unknown; itemId?: unknown }
    if (isItemType(o?.itemType) && typeof o?.itemId === 'string' && o.itemId) {
      wanted.push({ itemType: o.itemType, itemId: o.itemId })
    }
  }

  const mine = await payload.find({
    collection: 'bookmarks',
    where: { user: { equals: user.id } },
    limit: 1000, pagination: false, depth: 0,
  })
  const have = new Set(mine.docs.map((b) => `${b.itemType}:${b.itemId}`))

  let added = 0
  for (const type of ['knapp', 'news'] as const) {
    const ids = [...new Set(wanted.filter((w) => w.itemType === type).map((w) => w.itemId))].filter(
      (id) => !have.has(`${type}:${id}`),
    )
    const valid = await existingIds(payload, type, ids).catch(() => new Set<string>())
    for (const id of ids) {
      if (!valid.has(id)) continue
      await payload.create({ collection: 'bookmarks', data: { user: user.id, itemType: type, itemId: id } })
      have.add(`${type}:${id}`)
      added += 1
    }
  }

  return json({
    added,
    items: [...have].map((k) => {
      const [itemType, itemId] = k.split(/:(.+)/)
      return { itemType, itemId }
    }),
  })
}
