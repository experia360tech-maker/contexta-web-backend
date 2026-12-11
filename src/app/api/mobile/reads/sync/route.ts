import { json } from '@/lib/client'
import { getAppUser, readBody, unauthorized } from '@/lib/auth'
import { isReadType, markRead, publishedIds, type ReadType } from '@/lib/items'

// POST /api/mobile/reads/sync   { items: [{ itemType, itemId }] }
// Use right after login to upload "already read" items saved on the phone. -> { added }
export const POST = async (req: Request) => {
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()

  const body = await readBody(req)
  const raw = Array.isArray(body?.items) ? (body.items as unknown[]).slice(0, 500) : []
  const wanted: Record<ReadType, Set<string>> = { knapp: new Set(), 'current-affair': new Set() }
  for (const r of raw) {
    const o = r as { itemType?: unknown; itemId?: unknown }
    if (isReadType(o?.itemType) && typeof o?.itemId === 'string' && o.itemId) wanted[o.itemType].add(o.itemId)
  }

  let added = 0
  for (const type of ['knapp', 'current-affair'] as const) {
    const valid = await publishedIds(payload, type, [...wanted[type]]).catch(() => new Set<string>())
    for (const id of valid) {
      await markRead(payload, user.id, type, id)
      added += 1
    }
  }
  return json({ added })
}
