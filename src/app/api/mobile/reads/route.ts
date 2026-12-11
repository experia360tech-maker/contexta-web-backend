import { json } from '@/lib/client'
import { getAppUser, readBody, unauthorized } from '@/lib/auth'
import { isReadType, markRead, publishedIds } from '@/lib/items'

// POST /api/mobile/reads   { itemType: 'knapp' | 'current-affair', itemId }
// Call when the user opens an article. Safe to call twice.
export const POST = async (req: Request) => {
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()

  const body = await readBody(req)
  const itemType = body?.itemType
  const itemId = typeof body?.itemId === 'string' ? body.itemId.trim() : ''
  if (!isReadType(itemType) || !itemId) {
    return json({ error: "itemType must be 'knapp' or 'current-affair', and itemId is required" }, 400)
  }

  const ok = await publishedIds(payload, itemType, [itemId]).catch(() => new Set<string>())
  if (!ok.has(itemId)) return json({ error: 'Item not found' }, 404)

  await markRead(payload, user.id, itemType, itemId)
  return json({ read: true, itemType, itemId })
}
