import { getAppUser, unauthorized } from '@/lib/auth'
import { intParam, json } from '@/lib/client'
import { resolveCards, retention, revisionDate, revisionStore } from '@/lib/revision'

export const GET = async (req: Request) => {
  const { payload, user } = await getAppUser(req)
  if (!user) return unauthorized()
  const limit = Math.max(1, intParam(new URL(req.url).searchParams.get('limit'), 10, 50))
  const today = revisionDate(new Date())
  const store = await revisionStore(payload)
  const [stats] = await store
    .aggregate<{ attempts: number; successes: number }>([
      { $match: { userId: user.id } },
      { $group: { _id: null, attempts: { $sum: '$attempts' }, successes: { $sum: '$successes' } } },
    ])
    .toArray()
  const attempts = stats?.attempts ?? 0
  const successes = stats?.successes ?? 0
  const cursor = store
    .find({ userId: user.id, dueDate: { $lte: today, $ne: null } })
    .sort({ priority: -1, dueDate: 1, _id: 1 })
    .batchSize(50)
  const items = []
  try {
    while (items.length <= limit && (await cursor.hasNext())) {
      const batch = []
      while (batch.length < 50) {
        const card = await cursor.next()
        if (!card) break
        batch.push(card)
      }
      const resolved = await resolveCards(payload, batch)
      for (const [i, card] of batch.entries()) {
        const detail = resolved[i]
        if (!detail) continue
        const { reviewId, itemType, itemId, dueDate, priority } = card
        items.push({ reviewId, itemType, itemId, dueDate, priority, ...detail })
      }
      if (batch.length < 50) break
    }
  } finally {
    await cursor.close()
  }
  return json({
    today,
    items: items.slice(0, limit),
    hasMore: items.length > limit,
    attempts,
    successes,
    retentionScore: retention(successes, attempts),
  })
}
