import type { Payload } from 'payload'

export type ItemType = 'knapp' | 'news'
export const isItemType = (v: unknown): v is ItemType => v === 'knapp' || v === 'news'

// Returns the subset of ids that exist (published, for Knapps).
export async function existingIds(payload: Payload, type: ItemType, ids: string[]): Promise<Set<string>> {
  if (ids.length === 0) return new Set()
  if (type === 'knapp') {
    const res = await payload.find({
      collection: 'knapps',
      where: { and: [{ id: { in: ids } }, { status: { equals: 'published' } }] },
      limit: ids.length,
      depth: 0,
      pagination: false,
    })
    return new Set(res.docs.map((d) => String(d.id)))
  }
  const res = await payload.find({
    collection: 'news-items',
    where: { id: { in: ids } },
    limit: ids.length,
    depth: 0,
    pagination: false,
  })
  return new Set(res.docs.map((d) => String(d.id)))
}
