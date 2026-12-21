import { enroll } from './revision'
import type { Payload } from 'payload'

// Content a user can open, mark as read and continue reading.
export type ReadType = 'knapp' | 'current-affair'
export const isReadType = (v: unknown): v is ReadType => v === 'knapp' || v === 'current-affair'
export const collectionOf = (t: ReadType) =>
  (t === 'knapp' ? 'knapps' : 'current-affairs') as 'knapps' | 'current-affairs'

// Returns the subset of ids that exist and are published.
export async function publishedIds(
  payload: Payload,
  type: ReadType,
  ids: string[],
): Promise<Set<string>> {
  if (ids.length === 0) return new Set()
  const res = await payload.find({
    collection: collectionOf(type),
    where: { and: [{ id: { in: ids } }, { status: { equals: 'published' } }] },
    limit: ids.length,
    pagination: false,
    depth: 0,
  })
  return new Set(res.docs.map((d) => String(d.id)))
}

// Saves "this user has opened this item". Safe to call many times.
export async function markRead(payload: Payload, userId: string, type: ReadType, itemId: string) {
  const found = await payload.find({
    collection: 'reads',
    where: {
      and: [
        { user: { equals: userId } },
        { itemType: { equals: type } },
        { itemId: { equals: itemId } },
      ],
    },
    limit: 1,
    depth: 0,
  })
  if (!found.docs[0]) {
    try {
      await payload.create({ collection: 'reads', data: { user: userId, itemType: type, itemId } })
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error
    }
  }
  await enroll(payload, userId, { itemType: type, itemId })
}
