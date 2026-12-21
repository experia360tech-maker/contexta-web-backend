import { randomUUID } from 'node:crypto'
import { getAppUser, readBody, unauthorized } from '@/lib/auth'
import { json } from '@/lib/client'
import { revisionStore, revisionDate, nextReview, resolveCards } from '@/lib/revision'

export const POST = async (req: Request) => {
  const { user, payload } = await getAppUser(req)
  if (!user) return unauthorized()
  const body = await readBody(req)
  const reviewId = body?.reviewId
  if (typeof reviewId !== 'string' || !reviewId) return json({ error: 'reviewId is required' }, 400)
  const now = new Date()
  const store = await revisionStore(payload)
  const filter = { userId: user.id, reviewId, dueDate: { $ne: null, $lte: revisionDate(now) } }
  const card = await store.findOne(filter)
  if (!card) return json({ error: 'Review is no longer due' }, 409)
  const [detail] = await resolveCards(payload, [card])
  if (!detail) return json({ error: 'Content no longer available' }, 404)
  let remembered = body?.remembered
  if (detail.question) {
    const index = body?.selectedIndex
    if (
      typeof index !== 'number' ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= detail.question.options.length
    )
      return json({ error: 'Send a valid selectedIndex' }, 400)
    remembered = index === detail.question.correctIndex
  }
  if (typeof remembered !== 'boolean')
    return json({ error: 'Send remembered as true or false' }, 400)
  const next = nextReview(card.stage, remembered, now)
  const result = await store.updateOne(
    { ...filter, _id: card._id },
    {
      $set: { ...next, reviewId: randomUUID() },
      $inc: { attempts: 1, successes: remembered ? 1 : 0 },
    },
  )
  if (!result.matchedCount) return json({ error: 'Already reviewed' }, 409)
  return json({ remembered, nextDueDate: next.dueDate, completed: next.dueDate === null })
}
